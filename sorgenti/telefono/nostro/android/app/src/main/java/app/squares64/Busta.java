package app.squares64;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PublicKey;
import java.security.SecureRandom;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.security.spec.ECPoint;
import java.security.spec.ECPublicKeySpec;
import java.security.spec.PKCS8EncodedKeySpec;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyAgreement;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * La busta delle notifiche. Il server la chiude per questo telefono, come vogliono gli standard del web (RFC 8291 e 8188, in sorgenti/server/bussa.ts): chi la porta non la può leggere.
 * Qui non c'è niente di Android, così si prova anche su un computer: sorgenti/prove/busta.mjs
 */
final class Busta {

    /** la chiave privata, che non esce dal telefono; quella pubblica e il segno, che vanno al server */
    final byte[] privata, pubblica, segno;

    Busta(byte[] privata, byte[] pubblica, byte[] segno) {
        this.privata = privata;
        this.pubblica = pubblica;
        this.segno = segno;
    }

    static Busta nuova() throws GeneralSecurityException {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC");
        g.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair k = g.generateKeyPair();
        byte[] punto = new byte[65], segno = new byte[16];
        ECPoint w = ((ECPublicKey) k.getPublic()).getW();
        punto[0] = 4;
        metti(w.getAffineX(), punto, 1);
        metti(w.getAffineY(), punto, 33);
        new SecureRandom().nextBytes(segno);
        return new Busta(k.getPrivate().getEncoded(), punto, segno);
    }

    // un numero in 32 byte, con gli zeri davanti se è più corto
    private static void metti(BigInteger n, byte[] dove, int da) {
        byte[] b = n.toByteArray();
        int quanti = Math.min(32, b.length);
        System.arraycopy(b, b.length - quanti, dove, da + 32 - quanti, quanti);
    }

    /** dentro ci sono, in fila: il sale (16 byte), la misura dei pezzi (4), quanto è lunga la chiave di chi manda (1), la chiave, e il testo cifrato */
    String apri(byte[] b) throws GeneralSecurityException {
        if (b.length < 21 + 65 + 17 || b[20] != 65 || b[21] != 4) throw new GeneralSecurityException("busta");
        byte[] sale = Arrays.copyOf(b, 16), lui = Arrays.copyOfRange(b, 21, 86);
        KeyFactory f = KeyFactory.getInstance("EC");
        ECPrivateKey mia = (ECPrivateKey) f.generatePrivate(new PKCS8EncodedKeySpec(privata));
        ECPoint punto = new ECPoint(new BigInteger(1, Arrays.copyOfRange(lui, 1, 33)), new BigInteger(1, Arrays.copyOfRange(lui, 33, 65)));
        PublicKey sua = f.generatePublic(new ECPublicKeySpec(punto, mia.getParams()));
        KeyAgreement accordo = KeyAgreement.getInstance("ECDH");
        accordo.init(mia);
        accordo.doPhase(sua, true);
        byte[] seme = ricava(segno, accordo.generateSecret(), unisci(testo("WebPush: info\0"), pubblica, lui), 32);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(
            Cipher.DECRYPT_MODE,
            new SecretKeySpec(ricava(sale, seme, testo("Content-Encoding: aes128gcm\0"), 16), "AES"),
            new GCMParameterSpec(128, ricava(sale, seme, testo("Content-Encoding: nonce\0"), 12))
        );
        byte[] r = c.doFinal(b, 86, b.length - 86);
        // in fondo c'è un 2, e dopo forse degli zeri
        int fine = r.length - 1;
        while (fine >= 0 && r[fine] == 0) fine--;
        if (fine < 0 || r[fine] != 2) throw new GeneralSecurityException("fine");
        return new String(r, 0, fine, StandardCharsets.UTF_8);
    }

    private static byte[] testo(String t) {
        return t.getBytes(StandardCharsets.UTF_8);
    }

    private static byte[] unisci(byte[]... L) {
        int n = 0;
        for (byte[] x : L) n += x.length;
        byte[] r = new byte[n];
        n = 0;
        for (byte[] x : L) {
            System.arraycopy(x, 0, r, n, x.length);
            n += x.length;
        }
        return r;
    }

    // HKDF con SHA-256, per al massimo 32 byte
    private static byte[] ricava(byte[] sale, byte[] chiave, byte[] info, int n) throws GeneralSecurityException {
        return Arrays.copyOf(firma(firma(sale, chiave), unisci(info, new byte[] { 1 })), n);
    }

    private static byte[] firma(byte[] chiave, byte[] x) throws GeneralSecurityException {
        Mac m = Mac.getInstance("HmacSHA256");
        m.init(new SecretKeySpec(chiave, "HmacSHA256"));
        return m.doFinal(x);
    }
}
