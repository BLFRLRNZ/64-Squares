// I primi problemi: posizione|ultima mossa|soluzione|difficoltà|temi|come continua. Gli altri sono in libro/problemi.json, li crea genera.js e li sceglie raccogli.js
const PROBLEMI=`4r3/1p1k4/p1b5/P2p1Q2/8/1PP3P1/1KB2q2/8 b - -|g6f5|f2f5|550||c2f5 d7d6 b2c2 d6e5
8/1r6/2P3p1/p2B3p/P7/5Pk1/6P1/6K1 w - -|g4g3|c6b7|570|promo,finale|g3f4 b7b8q f4e3 b8b6
8/2N3p1/4R3/4P3/5k2/7P/2p5/6K1 b - -|g2g1|c2c1q|570|promo,finale|g1f2 c1c2 f2e1 c2c7
2k5/6p1/2P1p3/7p/8/3P2K1/5r2/3R4 w - -|c7c8|g3f2|580|presa,finale|g7g5 d1h1 h5h4 f2e3
2r5/4Npk1/8/p4p2/1P6/P3P1P1/5P2/4K3 w - -|g8g7|e7c8|590|presa,finale|a5b4 a3b4 g7f6 c8d6
8/6R1/p7/2k5/3rP3/5P1p/P1P2P1P/6K1 b - -|g6g7|d4d1|600|m1,corr,finale|
8/3k1pp1/1r2p3/4q2p/3B4/2P5/P4PPP/5RK1 w - -|b8b6|d4e5|600|presa,finale|f7f6 e5d4 b6a6 f2f4
6k1/2P2pp1/1p2p2p/2r5/3P2P1/4PP2/p4P2/R5K1 w - -|d5c5|d4c5|600|promo,finale|g8h7 c7c8q b6c5 c8c5
8/2pr4/5P1p/R7/P5k1/2P5/3p1KP1/2rR4 b - -|g1f2|c1d1|600|presa,finale|a5e5 d1c1 e5e4 g4g5
8/3p2k1/5ppp/3P4/5B2/r2R3P/8/3K4 b - -|d2d1|a3d3|600|presa,finale|d1c2 d3d5 c2c3 d5a5
2R5/5rkp/6p1/1P3n2/4K3/7P/P1P3P1/8 b - -|e3e4|f5d6|600|forch,finale|e4d4 d6c8 c2c4 f7a7
6k1/5ppp/4p3/1p3n2/p7/P2K3P/5bP1/2R5 w - -|e1f2|c1c8|610|m1,corr,finale|
3r2k1/3p1N2/1p3P2/4P2b/2B5/2K5/1pP5/8 w - -|f8g8|f7d8|610|presa,finale|g8f8 c3b2 h5f3 d8f7
3r4/8/1R2pk2/5p2/2R5/8/5PPP/6K1 b - -|c7c4|d8d1|610|m1,corr,finale|
R7/7p/5p1k/3P4/8/P4p2/3n1K1P/4rB2 b - -|g1f2|e1f1|610|finale|f2e3 f1e1 e3d2 f3f2
4rrk1/p5p1/2p1p1pp/3p4/8/PP2P2P/2K2BP1/5B1R b - -|d3c2|f8f2|610|presa|c2c3 e6e5 e3e4 e8f8
2R5/8/8/6pp/3kP3/5K1P/6P1/2r5 w - -|c5d4|c8c1|610|presa,finale|d4d3 c1d1 d3c3 d1d6
8/6k1/1p5p/p3r1p1/P1P5/5P2/P4PKP/4R3 w - -|g8g7|e1e5|610|presa,finale|g7f6 e5b5 f6e6 b5b6
8/5p2/2K2p1p/1P6/8/5kP1/3R2r1/8 w - -|e4f3|d2g2|610|finale|f3g2 b5b6 g2g3 b6b7
3r4/5Np1/4p1k1/5p2/2pn4/6PP/5KP1/3R4 w - -|h6g6|f7d8|610|presa,finale|d4b3 d8c6 g6h7 c6b4
8/2k2pp1/p7/7p/2N1K3/1P1rP1P1/1b3PBP/8 w - -|d4b2|e4d3|610|presa,finale|b2a1 g2f3 g7g6 f3d5
3r2k1/4R2p/8/2p1N1P1/1p3B2/b3P3/P1P2PP1/1K6 b - -|c7e7|d8d1|610|m1,corr|
8/8/5k1p/1p2ppp1/1P2b3/r2pR2P/3R2P1/3K4 b - -|e1d1|a3a1|620|m1,finale|
3r4/p1r5/2N3pk/8/3p4/3P4/PP3PPP/5RK1 w - -|c8c7|c6d8|620|presa,finale|c7c2 b2b4 c2d2 d8f7
8/5p1p/4k2p/1pQ5/6p1/8/p5r1/K7 w - -|d6e6|c5c6|620|forch,finale|e6f5 c6g2 h6h5 a1a2
8/2k1n1p1/5p1p/2q5/5P2/Q7/5P1P/6K1 w - -|c6c7|a3c5|620|presa,finale|c7d8 c5b5 f6f5 b5a4
6k1/1p4p1/6B1/4p2p/r3P2p/8/2P2bP1/1K1R4 w - -|h8g8|d1d8|620|m1,finale|
6R1/8/p1p2p2/4k2P/8/5P2/5K2/6r1 b - -|g3f2|g1g8|620|presa,finale|h5h6 g8h8 f2g3 h8h6
3r4/pp3N2/5k2/8/8/2P2K1R/8/8 w - -|g5f6|f7d8|620|presa,finale|f6e5 h3h4 e5f5 d8b7
r1b5/1p6/4p1p1/p3rk2/P1P1R1Rp/1P3B1P/1K3PP1/8 w - -|g5f5|e4f4|620|m1|
r2r4/1p3Q2/1p2p3/2B4p/4k3/7P/PPP2PP1/1K6 b - -|d4c5|d8d1|630|m1,corr,finale|
6k1/1RB5/p1p3p1/5p2/2b5/8/2r2PPP/6K1 b - -|f4c7|c2c1|630|m1,corr,finale|
6k1/4b1p1/5p2/3r4/8/8/R4PPP/6K1 b - -|a1a2|d5d1|630|m1,corr,finale|
1k6/ppp3pp/8/8/P7/5BP1/q4r1P/4R1K1 w - -|b2f2|e1e8|630|m1,corr,finale|
3r1k2/2R5/5Np1/1p1p2P1/p2Pp3/4Pn1P/1r6/3R3K b - -|h7c7|b2h2|630|m1|
8/7p/8/p4b1k/7P/6Q1/P4KP1/8 w - -|g4h5|g3g5|630|m1,finale|
6k1/3p1ppp/2pr4/1r2R3/4pP1P/P1PbP3/6P1/3R2K1 w - -|b8b5|e5e8|630|m1,corr|
8/5p2/5R2/5p1k/1p4r1/pP1r4/P2p1P2/3R3K b - -|g1h1|d3h3|630|m1,finale|
6k1/2p1R1p1/p2p2B1/1p1P2r1/1PP5/P3K1P1/1r6/8 w - -|f2b2|e7e8|630|m1,finale|
5r1k/3pR3/1p1P3p/p1p1r3/P3B3/1P4PP/7K/8 w - -|e8f8|e7e5|630|presa,finale|f8f2 e4g2 h8g7 h2g1
6k1/5ppp/p2N2b1/bp6/3p2P1/7P/1r2PPB1/3K2R1 b - -|e4d6|b2b1|640|m1|
6kr/1p4p1/p1p5/P1P1B2p/1P3P1P/5RP1/3q4/4R1K1 b - -|c3f3|d2e1|640|presa|g1g2 g8f7 f3f2 h8d8
2r1kb1r/p1p1pppp/P1p3q1/3p4/3Pb3/4B2P/1PP1PPP1/1R1QKBR1 b k -|h1g1|e4c2|640|forch|d1c1 c2b1 h3h4 c8b8
1k1r3r/Np3ppp/2qb1n2/2p5/Pp1P4/4P3/1P3PPP/R1BQ1RK1 w - -|c8b8|a7c6|640|presa|b7c6 g2g3 h7h5 f2f4
8/1p5p/4rppk/1p6/1P1Q3P/P5P1/1Pr5/6K1 b - -|h2h4|e6e1|640|m1,finale|
6k1/5pp1/p7/1p6/PP2P1bp/2Q2pq1/2B3P1/7K b - -|h2h1|g3g2|640|m1,finale|
6q1/6bp/1p2pk2/3b1p1Q/3P4/rpn1BP1B/2p3PP/2R1R1K1 w - -|a8g8|e3g5|640|m1|
3r4/7Q/1pkP2R1/p1p5/P4p2/1q5P/6P1/6K1 w - -|d7c6|h7c7|640|finale|c6d5 c7f7 d5e5 g6g5
5k2/5p2/p4p2/P4Np1/4p3/1Pr1P3/5PPP/3R2K1 w - -|g7f8|d1d8|640|m1,finale|
1k3n2/pp3Npp/8/3r1p2/1b2n3/8/P1R3PP/2R4K w - -|c3b4|c2c8|640|m1,corr|
3k4/1p1r3p/5P2/3pQ3/3Pn2P/b7/P4P2/3R2K1 w - -|f8a3|e5b8|640|m1|
8/1p3kp1/p3p3/2PbP2p/PB5P/7r/5P2/4R1K1 b - -|b1e1|h3h1|640|m1,finale|
2r1k3/1R3p1p/3p1P2/1p6/3n4/7P/5K2/6R1 w - -|f8e8|g1g8|640|m1,finale|
2b1r3/1p1p1k1p/3p1N2/3P2P1/1P6/3r4/1b3PP1/3RR1K1 w - -|g8f7|f6e8|640|presa|d3b3 e8d6 f7g7 d6c8
6k1/6p1/5p1p/2p1pP2/p1P5/P3P1PP/1r2Q2K/2q5 b - -|g4e2|b2e2|650|m1,finale|
6kr/p1p3pp/5p2/1pQ5/1Pb4P/2q5/4PPP1/3K1B1R b - -|e1d1|c4b3|650|m1|
8/p1k4p/1p6/2p1p1p1/3b4/BP5r/P2PRP2/4K3 b - -|c1a3|h3h1|650|m1,corr,finale|
2r2k2/5pp1/7p/BR1p3P/1P4P1/K7/3r1P2/3bR3 b - -|b3a3|c8c3|650|m1|
5kr1/r2pRp2/3P3p/4Q3/7P/8/5P1P/5K2 w - -|g7g8|e7e8|650|m1,finale|
5k2/pp3ppp/8/1B3P2/1P1p4/6P1/b2PQ1KP/2r5 w - -|g8f8|e2e8|650|m1,finale|
3r4/3k4/1p1P2pq/p1p4p/P4p2/1P4RP/6P1/4Q1K1 w - -|e8d7|e1e7|650|finale|d7c6 g3d3 h6g7 e7g7
1k6/p1pr1pp1/2p1p2p/P1B1b3/1P6/5P2/6KP/3R4 w - -|d4e5|d1d7|650|presa,finale|b8c8 d7f7 a7a6 f3f4
r1b3k1/1p2nppp/8/p7/8/6B1/PP2NPPP/3R2K1 w - -|d5e7|d1d8|650|m1,corr|
3r2k1/5p2/8/4P1p1/PP2Q3/3pK2P/2q2P2/8 b - -|d2e3|c2e2|650|m1,finale|
1R6/5ppk/3p1n1p/3Pp3/4P2P/r4PP1/q3B1K1/2Q5 b - -|d2c1|a2e2|650|presa|g2h1 e2f3 h1g1 f3g3
7k/5Qpp/1p6/p1p1r3/3pP3/3q1P2/6P1/4R1K1 w - -|e8e5|f7f8|650|m1,corr,finale|
5br1/pR5p/P1p1kp1P/3pP3/3P4/2r4P/P4P2/4K1R1 w - -|e7e6|g1g8|660|presa|f8h6 e5f6 e6f6 e1f1
4r3/6pk/1p5p/p1pQ4/P4P2/1P4PP/7K/4r3 b - -|g1h2|e8e2|660|finale|d5g2 e2g2 h2g2 e1e3
8/1B3pk1/1P2b2R/P4pP1/4p3/r7/1r4P1/5K2 b - -|e2f1|a3a1|660|m1|
8/2R1n3/4pkrQ/p2p2p1/P2P1pP1/4P3/3r1PP1/5RK1 w - -|g8g6|h6f8|660|m1|
rn4k1/6pp/1B6/p5N1/P1q5/7P/1P4P1/3R3K w - -|f7c4|d1d8|660|m1,corr|
4k3/1Q2rp2/8/p1pPp3/2P5/1P4PN/5P1q/1K1R4 w - -|d7e8|b7c8|660|m1,corr|
2r5/PQ6/4pk2/3pNpp1/3Pn3/4P2P/2r3PK/8 w - -|g6f6|b7f7|660|m1|
3rr1k1/1p2q2p/2ppb2p/4p3/2P1P3/P6P/1nQN1PP1/3RR1K1 b - -|a4c2|b2d1|660||e1d1 e8f8 d1b1 e6h3
8/1RR2pk1/5n1p/p4Kp1/8/5PP1/1P1r3r/8 b - -|f4f5|d2d5|660|m1|
3r1k2/1Rp2ppp/p7/5N2/1n6/q1b5/2P2PPP/3R2K1 w - -|a8d8|d1d8|660|m1,corr|
6kr/5ppp/8/pp1B4/2pn4/6P1/PP3P1P/1K2R3 w - -|f8g8|e1e8|660|m1,corr,finale|
rq2k2r/n3bpp1/Qp3n1p/p7/3P4/P3PNBP/1P3PP1/4K1NR w Kk -|f8e7|g3b8|660|presa|e8g8 b8a7 f8c8 g1e2
5rk1/5pp1/2br4/1p2p3/1P2Pn2/2PQ2PB/3N3P/5RK1 w - -|d5f4|d3d6|660|presa|f4h3 g1g2 c6e8 g2h3
6k1/7p/2Q1r1p1/6P1/p5q1/Pb6/5PP1/2R3K1 w - -|e8e6|c6c8|660||g8f7 c8d7 e6e7 d7g4
R7/p5kp/5p2/8/5p2/6r1/r7/4K3 b - -|f1e1|g3g1|660|m1,finale|
6r1/R1p4p/1p1k1p2/3b1K1P/8/1r6/8/3R4 b - -|g4f5|b3f3|660|m1|
r2qkb1r/ppp2pp1/2n3np/8/3PB3/5N2/PPP2PPP/R1BQR1K1 w kq -|d5d8|e4c6|660|m1|
6r1/1p2k1p1/p1p4B/P4Q1P/1P2P3/8/2q2PP1/3rR1K1 w - -|f8e7|h6g5|660||e7d6 f5f4 d6e6 f4g4
8/5ppk/1p5p/p2p3r/P3p3/4P1P1/4q3/5RK1 b - -|f2g3|e2h2|660|m1,finale|
3r2k1/1p4p1/7p/3q1p2/p2p1K2/6PP/1P6/4R2R b - -|e5f4|g7g5|660|m1,finale|
1r1r2k1/p2p1ppp/b2Q4/3PN3/8/P1P2PPq/1RP4P/1R4K1 b - -|f1b1|b8b2|670|presa|b1c1 h3h6 d6h6 g7h6
6k1/3b1p2/B1p3p1/3pp1K1/5P2/8/5q2/8 b - -|h4g5|f2f4|670|m1,finale|
8/1p6/p5Rp/P3kp1P/1bB5/8/4NK2/8 w - -|f6e5|g6e6|670|m1,finale|
3r3k/p1R2Q2/3r4/4p3/1P1pP3/P2P3q/4KP2/8 w - -|e6d6|f7g7|670|m1|
1k1r1br1/p1p1pp1Q/2p2qp1/8/4P3/8/PP3PPP/R1B3KR b - -|h3h7|d8d1|670|m1,corr|
5r2/2RNp3/1R3pb1/k6p/3Pn3/4P2P/P5P1/6K1 w - -|f7f8|c7a7|670|m1|
2r2rk1/5pp1/p2Np2p/P1P5/8/2q1BQP1/Pn3PRP/6K1 b - -|h5f3|c3e1|670|m1,corr|
1k6/pp3p1p/3q1p2/5B2/P3K2P/1n2P3/1P3PP1/8 b - -|f3e4|b3d2|670|m1,finale|
8/5Q2/1kp1p1r1/3p4/3PbP1B/1Pb1P2P/4B1Pq/5KR1 w - -|c7b6|h4d8|670|m1|
6k1/p4pp1/7q/4b3/Pp2p3/4P1PQ/P4P2/2B4K b - -|h2h1|h6h3|670|presa,finale|h1g1 h3e6 c1d2 e6a2
3r4/Q2b1kp1/2p4p/1p1p4/1P6/P1PKP1n1/3B4/3R3q b - -|e2d3|h1e4|670|m1|
6k1/5ppp/3b1n2/3pp1N1/7P/4P1P1/1rr2P2/3RKR2 b - -|f3g5|c2e2|670|m1|
2r3k1/2p2p1p/p5p1/1p6/6n1/1PP3q1/2Q3B1/3R3K b - -|d4d1|g3h2|670|m1|
3k3r/5QR1/nqp5/3p3p/1b6/6PP/1PPp2PK/1R6 w - -|e8d8|f7d7|670|m1|
2r3k1/3bn1pp/1B2r3/Q3p3/p4p2/P7/3NP1PP/4KB1n b - -|c5a5|c8c1|670|m1,corr|
8/p1k1n1pp/Pr2p3/2p1N3/4P3/2PK2P1/3R1r2/R7 b - -|d1d2|b6d6|670|infi,devia|d3c4 d6d2 e5d3 d2d3
r1bk1b1r/ppp1n1pp/8/1B1PNp2/P7/1nN5/1P1P1PPP/2BK3R w - -|f7f5|e5f7|670|m1|
r3kbr1/Bp2p3/5ppp/8/3pPn2/3P2Pq/PPP2P1P/RN1Q2KR b q -|f1g1|h3g2|670|m1|
5br1/5p2/p1kp1Np1/1p5p/1P5P/6P1/P1PK1P2/4R3 w - -|d7c6|f6g8|670|presa,finale|d6d5 c2c3 a6a5 b4a5
5k2/2R5/7R/3r3p/bP6/6P1/5PKP/8 w - -|d1d5|h6h8|670|m1,finale|
8/5p2/6pk/7p/p2Q3P/4N3/5PP1/6K1 w - -|g7h6|d4h8|670|m1,finale|
2r1r1k1/1pp2pp1/p7/2Pqp2p/P2nN3/4Q1PP/1P2PP2/3RKR2 b - -|d2e3|d4c2|670|m1,affo|
8/ppR2pkp/5p2/3b4/3r4/1P6/5PPP/r3R1K1 b - -|e7e1|a1e1|680|m1,corr|
2bqr3/5ppp/2pn3k/p7/8/2PB2N1/PrP2PPP/2RQR1K1 w - -|f8e8|d1h5|680|m1|
3r2k1/5ppp/3q1n2/1P6/2R4P/PQ2P3/5PP1/4KR2 b - -|h1f1|d6d2|680|m1|
2rk1b1r/Q3pppp/8/2p1N3/2b5/P7/1Pq2PPP/R1B2RK1 w - -|e6c4|a7d7|680|m1|
4r2k/6pp/2R1p3/4NrQ1/7K/1P5P/P6P/6q1 b - -|g4h4|g1g5|680|m1|
1rbk1b1r/pp1pp1p1/2nP1pB1/6N1/7P/4P3/PP1K2P1/RN5R w - -|h5h8|g5f7|680|forch|d8e8 f7h8 e8d8 h8f7
3r2k1/1p3pp1/2p4p/p2p4/3P1qP1/1PbP1P2/3N1QP1/3RR1K1 b - -|e2f2|c3d4|680|presa|f2d4 f4d4 g1h1 d4d3
1rb2rk1/1p1n1ppp/p2pp3/8/3P2P1/5N2/Pq1BPPP1/1Q2KB1R w K -|b6b2|b1h7|680|m1|
2r3k1/2p2ppp/2p1p3/p1PpB3/1q1P4/3bP2P/4QPP1/5KR1 b - -|h5e2|b4b1|680|m1,corr|
2kr1bnr/2pqppp1/1pN1b2p/pB1p4/8/2N1P3/PPPP1PPP/R1BQ1RK1 w - -|a7a5|b5a6|680|m1|
1rk2r2/5p2/p1p2Q2/2ppN1Bp/P7/2P4P/1P3PP1/6K1 w - -|d7c8|f6c6|680|m1|
r5k1/pp3r1p/3pQ1p1/n6P/3q4/6N1/PPP2PP1/1K3B1R b - -|h4h5|d4d1|680|m1,corr|
k3r3/p5Q1/p1pq1n2/7r/2P1P1p1/P2P2P1/4BP2/1R1R2K1 w - -|d8e8|g7b7|680|m1|
8/5p1k/2r2B1n/3q3Q/1Pp1p3/4P2P/5P2/2R3K1 w - -|f5h6|h5d5|680|presa|c6f6 c1c4 h6f5 d5e4
3r2k1/1p3ppp/8/7q/1R6/1Q6/2r2PPP/5RK1 w - -|g6h5|b3c2|680|presa|h7h6 b4b3 h5g4 b3g3
Q2r2k1/5ppp/8/1p5q/1R6/8/5PPP/5RK1 w - -|d2d8|a8d8|680|m1,corr|
5kr1/p4pp1/2B5/4RP2/6R1/6KP/PPr5/8 w - -|d2c2|e5e8|690|m1,corr|
r1b3k1/pp1p1ppp/2p5/1Pb5/4N2n/q7/N1P1K1PP/1R1Q1B1R b - -|c3e4|a3e3|690|m1|
3Rr1k1/5ppp/7q/5Q2/p1p2n2/P6P/1P3bP1/1R3K2 w - -|e2e8|d8e8|690|m1,corr|
5rk1/p6p/1p3p2/2P1b3/br2P3/3B3P/P4PP1/2K4R b - -|b1c1|e5f4|690|m1|
4Q3/1p3ppk/1R6/3p3p/P2P3P/5N2/5PP1/6K1 w - -|g8h7|f3g5|690|m1,finale|
5k2/2R5/p2N1B2/1p5p/1nP5/7P/P1b2PPK/8 w - -|c6b4|c7c8|690|m1|
3r1rk1/pp4pp/4R3/2p5/3p2n1/2PB4/PP2KPP1/RN1Q3q b - -|f1e2|f8f2|690|m1|
1k5r/5pp1/1p5p/p6P/PP1b4/1q6/3P4/2R1KR2 b - -|d1e1|h8e8|690|m1|
6k1/1p3ppp/p2q4/3p4/3Q4/P5PP/1Pr2P1K/4R3 w - -|c8c2|e1e8|690|finale|d6f8 e8f8 g8f8 d4d5
3rr3/6k1/p5pp/2B2p2/3N4/4R2P/5PPK/1q3Q2 b - -|g1h2|b1f1|690|presa|d4e6 g7g8 e6d8 e8e3
3rkb1r/1bp2pp1/4p2p/p2q4/P1NP2P1/6P1/1PQBNP1K/1R3R2 b k -|h3g4|d5g2|690|m1|
2rq2k1/1p3p2/p1pPr1pQ/3n4/Pn1p4/8/1P1P1PPP/RBB3K1 b - -|h5h6|e6e1|690|m1,corr|
3rr1k1/1p3pp1/p5qp/P2p4/4p2n/1BP1Pn1P/RP1BQP1P/5K1R b - -|d1e2|g6g2|690|m1|
1k3r2/p5pp/Ppqbp3/2p5/2P1B3/2Q3P1/1P1nK2P/R1B2R2 b - -|f2e2|c6e4|690|presa|c3e3 e4c4 e3d3 c4d3
rnb1kb1r/ppp2ppp/4pn2/8/3qN3/3B4/PPP2PPP/R1BQK1NR w KQkq -|d8d4|d3b5|690|scop|c8d7 d1d4 d7b5 e4f6
3rk2r/4q2p/p1p3p1/4n3/2P2P2/7Q/PK2R1PP/4R3 w k -|d7e5|e2e5|690|inch|d8d7 e5e7 d7e7 h3c8
4kb2/p3pp2/1pP3p1/1Q2B3/7r/P2p4/1P3PPP/R2R2K1 w - -|d4d3|c6c7|690|m1|
5rk1/6b1/1p3pBp/3bp3/1q4P1/p2P2Q1/P1R2P2/2K5 b - -|b1c1|b4e1|690|m1|
2r2k2/pp3p2/5Qp1/P2N4/8/8/q1r2PPP/5RK1 w - -|g7f8|f6h8|690|m1|
6k1/6n1/1pq1N1Qp/3pB3/3P1P2/8/4rbPK/3R4 w - -|h5g7|g6g7|690|m1|
r1b3k1/pp3ppp/3p4/2Bp4/6n1/1B3N2/PPK2PPP/4R3 w - -|d7d6|e1e8|690|m1,corr|
r1k4r/2p1b1pp/ppQ1Np2/8/2PP1B2/8/qP3PPP/5RK1 w - -|d8c8|c6c7|700|m1|
r3kb1r/2p2ppp/p4n2/4N3/8/2N1Q2q/PPP2Pb1/R1BR2K1 b kq -|d2e3|h3h1|700|m1|
6k1/p5p1/4p3/1prb4/1KN4R/2P4P/1P6/8 b - -|b3b4|c5c4|700|presa,finale|h4c4 d5c4 h3h4 g8h7
3r1rk1/p3Rpp1/Bpb4p/6P1/5P2/2N1Q2q/PPP4P/4R1K1 b - -|f3f4|h3g2|700|m1|
2r1k2r/4bppp/2p1pn2/4R3/1p1q4/PP1p3P/1B1P1PP1/RN1Q2K1 b k -|c1b2|d4b2|700|presa|e5a5 b2a1 a3b4 a1d4
3r2k1/1p3ppp/4p3/2Q5/7P/3n1q2/P4P1K/2RB1R2 b - -|g3h4|f3f4|700|inter|h2g2 d3c5 c1c5 g7g6
4kb1r/4ppp1/7p/p2pP3/6b1/1P1PB3/P1r1BqPP/3K3R b k -|f1e2|f2e2|700|m1|
r1bk3r/pp1N1ppp/4pq2/1Bb5/8/4B3/PPP2PPP/2KR3R w - -|f8c5|d7f6|700|presa|d8c7 e3c5 g7f6 c5e7
r4rk1/1p3pBp/p3p3/6qN/8/3p1P2/3Pn3/2RQRK2 b - -|g2f1|g5g1|700|m1|
1r1r4/1p3p1k/4R3/6Q1/1P6/P2p2p1/2P3P1/1K6 w - -|g8h7|e6h6|700|m1,finale|
2r3k1/p4ppp/q2b4/2r1pQ2/1p2P3/2N3P1/1P1P1P1P/2B1n2K b - -|h3f5|a6f1|700|m1,corr|
3r2rk/PB4p1/7q/4B3/3p3Q/3P4/1PP2PP1/4R2K w - -|g5h6|h4h6|700|m1|
r1b2q1k/1p1p2p1/2nN3p/p3p1N1/P3P3/8/4BRPP/2R3K1 w - -|d8f8|f2f8|700|m1,corr|
4rrk1/1Q4pp/p1R5/5p1P/3P4/P2RB1bK/1P4P1/4qq2 b - -|g4h3|f1h1|700|m1|
1rq3k1/6br/2p2pNp/2p5/Q1P1p3/P1B1P2P/1P4P1/3R2K1 w - -|h8h7|g6e7|700|forch|g8h8 e7c8 b8c8 d1d7
r1b2r1k/pp3Qpp/4p3/8/8/2P4P/P1P1B1Pq/3RKR2 w - -|g8h8|f7f8|710|m1,corr|
rk3b1r/pp2p1pp/5n1q/1B6/2Q5/2N2K2/P4PPP/R2R4 w - -|d2h6|d1d8|710|m1,corr|
r2q1rk1/pppb1pp1/3p1b2/3P3p/4Q3/3BB3/PPP2PPP/R4RK1 w - -|h7h5|e4h7|710|m1|
5rk1/1pp1P1b1/p6p/8/3q4/3Q4/P2N2PP/3RK3 b - -|e4d3|d4f2|710|m1|
1r2k2r/pp3pp1/2p2n1p/4p3/3B2PP/1P2KP2/P1q5/1R1Q1R2 b k -|b2d4|f6d5|710|m1|
r3kb1r/1pp1qppp/2Np4/3b4/1B6/1P2Q3/P3PPPP/1K3B1R w kq -|d8e7|c6e7|710|presa|f8e7 b4c3 d5e6 e3g3
rn1q1br1/pp4p1/2p4p/k7/2Q5/2NPB3/PPP2PPP/R3R1K1 w - -|b4a5|c4a4|710|m1|
1rb3k1/ppp2ppp/1b2p3/n3P3/2B1NB2/2P5/PPK3PP/3R4 w - -|c6a5|d1d8|710|m1,corr|
5rk1/5ppp/2p2qb1/p3n1N1/P3P2Q/1rP1b1NP/6P1/3RKB1R b - -|e2g3|f6f2|710|m1|
rnb1kb1r/pp1pqp1p/6p1/2p1Q3/8/5N2/PPP1PPPP/R1B1KB1R w KQkq -|d8e7|e5h8|710|presa|f7f6 c1h6 d7d5 h6f8
3krq2/5Qpp/1pp5/8/3p2B1/8/PPP2PPP/1R4K1 w - -|d6f8|f7d7|710|m1|
5r2/4kpp1/5n1p/8/1pP1bq1P/r4N2/3RP1P1/3QKB1R b K -|d8d2|f4g3|710|m1|
5rk1/1b3pp1/2p2q1p/p2p4/2P5/1P2r3/PbRQN1PP/5BKR b - -|d1d2|e3e2|710|sacr|d2e2 b2d4 e2f2 d4f2
rnb3k1/pp3ppp/5P2/8/P7/B1pQ4/2P1KPqP/1R5R w - -|c6g2|d3d8|710|m1,corr|
r2q3r/pp4p1/1b3p2/2knR1N1/Q7/P1P3P1/1P1P1P1P/R1B3K1 w - -|c6c5|g5e4|710|m1|
r1bB1b1r/ppp2k1p/2n1p1p1/7Q/3P4/8/PPP2PpP/R3KB1R w KQ -|g7g6|h5f3|710|forch,inter|f7g8 f1g2 c8d7 d8c7
4rk1r/ppq3pp/5b2/P4B2/8/3Q3P/1P1P1PP1/R1B3K1 b - -|e4d3|e8e1|710||d3f1 e1f1 g1f1 c7f4
r5k1/3Q2pp/6q1/r3R3/8/P1n1P2P/5PP1/4R1K1 w - -|d5c3|e5a5|710|presa|a8f8 d7d4 f8c8 a5e5
8/6pk/4p3/7p/3P1Qq1/1P6/r7/3R1R1K w - -|a8a2|f4g4|740||h5g4 d1d3 a2a5 h1g1
8/4kp2/3Rp3/4B3/7p/2P5/r4PPP/6K1 b - -|d1d6|a2a1 d6d1 a1d1|760|m2,corr,finale|
8/5ppk/2R4p/4P3/8/2K4P/5P1P/5r2 b - -|c2c3|f1c1 c3d4 c1c6|760|infi,finale|h3h4 c6c2 d4e3 c2c4
2r4n/5Qpk/1q2R2p/8/p4p2/P1P5/1P4PP/7K w - -|g6h8|f7f5|760|inter|h7g8 e6b6 c8e8 b6e6
6k1/5ppp/1p6/p2R4/6P1/2b4P/4r3/1K6 w - -|e1c3|d5d8 e2e8 d8e8|760|m2,corr,finale|
8/1p3p1p/6k1/8/P3R1K1/6PP/r7/8 b - -|d4e4|f7f5 g4f3 f5e4|770|forch,finale|f3e3 a2a4 g3g4 g6g5
r1b2rk1/pp1p1p1p/n4b1Q/q2N4/2PpP3/P6P/1P3PP1/3RKB1R w K -|d8a5|b2b4|780|sacr|f6g7 d5f6 g7f6 b4a5
8/1b1p4/pp6/3p2P1/3P4/1PK2k2/2P5/8 w - -|c8b7|g5g6|780|promo,finale|a6a5 g6g7 a5a4 g7g8q
3R3r/4ppb1/4k3/P7/6P1/4P1P1/1P4K1/8 w - -|f8g7|d8h8 g7h8 a5a6|790|promo,finale|h8b2 a6a7 e6f6 a7a8q
1r6/1r2kp2/4p3/4P2p/8/5p2/5P1P/R5K1 b - -|b1a1|b7b1 a1b1 b8b1|790|m2,sacr,corr,finale|
8/8/6p1/5p1p/2k2P1P/3pK1P1/8/8 b - -|f3f4|c4c3|790|finale|e3f2 d3d2 f2e2 c3c2
8/3bk3/7R/1p6/6p1/3p2P1/1P3P1P/6K1 b - -|b6h6|d3d2|800|finale|h6h7 e7d8 h7h8 d8c7
7k/6pp/8/p7/3p4/PR6/1P1qrPPP/5QK1 w - -|e8e2|b3b8 e2e8 b8e8|800|m2,corr,finale|
8/4bk2/2R4p/4B3/r7/1R6/1P3PPP/6K1 b - -|b5b3|a4a1 c6c1 a1c1|800|m2,corr|
4r3/3k4/p7/1p4Q1/2pBrP2/2P5/PP3PPP/R5K1 b - -|c5g5|e4e1 a1e1 e8e1|800|m2,sacr,corr|
2k4r/1pp5/7p/R4Np1/1b2p3/1P5P/P1K3P1/8 w - -|a3b4|a5a8 c8d7 a8h8|800|infi,finale|d7e6 g2g4 e6e5 h8c8
6k1/1R3ppp/8/8/2bp1nP1/6NP/2P3BK/4r3 w - -|e8e1|b7b8 e1e8 b8e8|800|m2,corr|
3R4/5ppk/1Q2p2p/4P3/p7/2b3B1/2q2PPP/6K1 b - -|c7b6|c2c1 d8d1 c1d1|810|m2,corr|
8/2n1k3/3p2p1/3P4/2K1PN2/5p1P/1P6/8 b - -|d3f4|f3f2|810|promo,finale|c4d3 f2f1q d3e3 g6g5
3Bk1r1/5pp1/Rb5p/1p1p3P/1P1Pb1Pn/3r3B/4QP2/4KR2 b - -|g5d8|h4f3 e2f3 e4f3|810||a6a1 b6d4 a1c1 d4c3
6k1/1p3ppp/4p3/2R5/3r1q1P/7K/P4P2/3B1R2 w - -|d8d4|c5c8 d4d8 c8d8|810|m2,corr|
5R2/4pKp1/8/8/7P/6k1/1p6/8 w - -|b3b2|f8b8|810|finale|g3h4 f7e6 h4g4 e6e5
q1bbkr2/1pQ2pp1/4p2p/4p3/4P3/2P4P/P1P2PP1/1K3B1R w - -|e7d8|f1b5 c8d7 c7d7|820|m2|
6k1/5pp1/Q7/8/8/5PP1/1P1r3P/1qR4K b - -|c7c1|b1c1 a6f1 c1f1|820|m2,corr,finale|
1r6/p1k1n1pp/B2pp3/2p5/3QP3/6P1/P1P1P2P/1R4K1 b - -|d1d4|b8b1 g1f2 c5d4|820|inter|e2e3 b1b6 a6d3 e6e5
8/1k3pp1/6rp/2n1BK2/4P3/1p1r4/1P3PP1/R1R5 b - -|e1c1|g6g5 f5f4 c5e6|820|m2|
1k6/1rb2p1p/6r1/P1R1pQ2/3p4/3P4/3P1PPP/6K1 b - -|c1c5|b7b1 c5c1 b1c1|820|m2,corr|
4kr2/p7/7p/P2R2p1/2r1n3/4P3/6PP/6K1 b - -|d1d5|c4c1 d5d1 c1d1|820|m2,corr,finale|
8/6k1/5n2/BR2N3/8/1n3K2/1Pr5/8 b - -|d5b5|b3d4 f3e3 d4b5|820|forch|a5b6 f6d5 e3d3 c2c1
8/3k4/3B3p/2Q5/4K3/2b4P/5P1P/8 w - -|e6d7|c5c7 d7e6 c7e7|830|m2,finale|
7k/2P4p/5p2/1N6/5q2/2P5/2b3PP/4K3 b - -|f2e1|f4e3 e1f1 c2d3|830|m2,finale|
5r2/2pb1pk1/8/3RPp1p/1r4pN/6B1/2P2PPP/6K1 b - -|d1d5|b4b1 d5d1 b1d1|830|m2,corr|
5b1r/1pR2pp1/7p/pk1qp3/4N3/3P2RP/PP3P2/6K1 w - -|e6d5|e4c3 b5a6 c3d5|840|forch|a5a4 g1f1 a6a7 g3f3
2r2rk1/p1q2ppp/1p6/1P1p4/P3p1n1/4P3/1BP1QPPP/2R1N1K1 b - -|f3e1|c7h2 g1f1 h2h1|840|m2,corr|
6k1/1p1R4/5Bp1/5n1p/8/PP3B1P/5PPK/2r5 w - -|h7g8|f3d5 g8f8 d7d8|840|m2|
1q4k1/1B2Q2p/6p1/5p2/7P/6P1/1Pp2P1K/2r5 w - -|d1c1|b7d5 g8h8 e7f6|840|m2,finale|
r5k1/p4p1p/Pp1R2p1/4Q3/2p3q1/3b4/R4PPP/6K1 b - -|d5d6|g4d1 e5e1 d1e1|840|m2,corr|
2k4r/1r6/2p4p/4P1p1/p7/b1P2bBN/3R1P1P/6K1 b - -|h4g3|b7b1 d2d1 b1d1|850|m2,corr|
6k1/1p4pp/pR2P3/n5pr/3p4/P2P4/P2r4/5RK1 w - -|h3h5|e6e7|850|promo|h5h1 g1h1 h7h5 e7e8q
4r1k1/p4ppp/8/3Q4/2p2P1P/2q5/P4PP1/1K1R4 b - -|b7d5|e8b8 d5b7 b8b7|850|m2,finale|
8/1p1k3P/8/5p2/5P2/3K4/2r3P1/n7 b - -|h6h7|c2c8|850|finale|g2g4 f5g4 f4f5 c8h8
r4r2/pNq1kpp1/4bb2/1B6/3p2p1/8/PPP2PP1/R1B1QRK1 w - -|d7e6|e1b4 c7c5 b4c5|850|m2|
3q2kr/p4ppp/P7/1P2Q3/4RP2/8/2r3PP/5RK1 w - -|a8d8|e5e8 d8e8 e4e8|850|m2,sacr,corr|
3r2k1/1bp1qp2/4p1PQ/3pP3/3p4/1PP2N2/5PP1/3R2K1 w - -|c5d4|h6h7 g8f8 h7h8|850|m2,corr|
2k1n3/Ppp2ppp/8/8/8/1R1p1P1P/3P1KP1/2r5 b - -|g1f2|c1a1|860|finale|b3d3 a1a7 d3e3 e8d6
5qrk/1pp1R3/pb1p2p1/3P2Q1/P2P4/8/1PN2PPP/6K1 w - -|g7f8|g5h4 f8h6 h4h6|860|m2|
2r3kr/1pq1b1p1/p2p1nBp/2p1p3/P3P3/2N4Q/2P2PPP/1R2KR2 w - -|e6e5|h3e6 g8f8 e6f7|860|m2|
7b/pp2rQ1p/3k1n2/3p1P2/3P3P/P7/P4P2/3R2K1 w - -|e8e7|f7f8|860||d6d7 f8b8 e7e4 d1b1
8/2k4P/5pB1/2Kp4/p1b5/8/8/3r4 b - -|h6h7|d1h1|860|finale|c5b4 c4b3 b4c3 h1h3
r1b1kb1r/ppp2pp1/4p2p/4n1B1/3qp3/1BP5/PP1N1PPP/R2QK2R b KQkq -|c2c3|e5d3 e1e2 d4f2|870|m2|
r2qk2r/1b3pbp/1p2p1p1/pN1pNn2/4nP2/B6P/PPP1P1P1/2RQKB1R b Kkq -|f2f4|d8h4 g2g3 h4g3|870|m2|
4r1k1/1pp1bpp1/p7/P1qbP2Q/3p3p/1P1B3P/2PB1PP1/4R1K1 w - -|e6d5|h5h7 g8f8 h7h8|880|m2,corr|
2r1r3/1pp2kB1/7p/p2p4/b3q3/2Q3PP/1P2PP2/4KBR1 b - -|d4g7|e4b1 e1d2 b1d1|880|m2|
3rr3/pp3pk1/6pp/8/3n1Q2/3b4/PP3PPP/2RR2K1 b - -|f1d1|d4e2 g1h1 e2f4|880|forch|h2h4 d8d7 f2f3 e8d8
2rr2k1/pp3ppp/3P1q2/3N4/6b1/QP4P1/P4P1P/3RR2K b - -|c7d5|f6f2 b3b4 c8c2|880|forch|e1e2 f2e2 d5e7 g8h8
1k1r4/ppp2qpp/8/2b5/P2n4/2N3P1/1P1QBP1P/5RK1 b - -|e1d2|d4f3 e2f3 d8d2|880|scop,forch,sacr|c3e4 f7f3 e4d2 f3d3
3rr3/1p3N1k/5np1/p2pNqQ1/P7/1P5P/2P2PP1/3RR1K1 w - -|e6f5|g5h6 h7g8 h6h8|880|m2|
2k3r1/p2b4/7p/4p3/2q5/5P2/3RPPBP/5K1R b - -|d1d2|c4c1 d2d1 c1d1|880|m2,corr|
6rk/pp1n1p2/2q2p1p/2p5/2P3Q1/P3P3/1P3PPP/2RR2K1 w - -|f8g8|g4h3|910||d7f8 g1h1 f6f5 d1g1
1r4k1/1p1nqp2/3p1p1p/P1pPP3/2P1P1r1/1P1B4/3Q1P1K/3RR3 b - -|f4e5|e7e5 h2h1 e5h5|920|m2|
2r3k1/8/8/8/P4N2/5qP1/4R3/4K3 b - -|f1e1|c8c1 e1d2 f3c3|930|m2,finale|
3r2k1/5Rbp/3NN3/3pP2p/p2P4/3b3P/1P3PPK/8 w - -|b5a4|f7g7 g8h8 d6f7|930|m2|
8/4kp2/1P4r1/8/2n3QP/4P3/5P2/6K1 w - -|d6c4|g4g6 f7g6 b6b7|930|promo,sacr,finale|e7e6 b7b8q c4e5 g1f1
6k1/p2n1ppp/2p5/1pN5/1P1P4/1QP1rP2/6Pq/5K2 b - -|d3c5|h2h1 f1f2 h1e1|940|m2|
6k1/1R4B1/5p2/p1p5/8/3q1PKP/PQ3P2/4r3 b - -|g2f3|d3g6 g3h2 g6g1|950|m2|
4r1k1/3p1ppp/b1p5/8/3P1P1P/4Bp2/Pr3P2/3RK2R b - -|h2h4|e8e3 f2e3 f3f2|950|m2,devia,sacr|
rnb4r/pp3ppp/2p1p3/1k6/3RnB1P/1NP5/P3PPP1/1K3B1R w - -|c4b5|e2e3 b5b6 d4b4|960|m2,scop|
8/2R5/4ppk1/3p4/p2PnQ2/P3P2p/1P3PrP/7K w - -|g7g6|c7c2|960|finale|e4g5 e3e4 g5e4 f4h4
1rbq4/ppN3Q1/2np1NB1/2k5/4PP2/PP6/2P3PP/R2R2K1 w - -|a8b8|d1d5 c5b6 d5b5|970|m2|
4r3/3k2p1/1R1Bpb1p/p6Q/2P5/8/P2r1PPP/6K1 w - -|e7d7|h5b5 d7d8 b6b8|970|m2|
8/1n4pp/4k3/P7/8/1P6/1KP5/8 w - -|e7e6|a5a6 b7d6 a6a7|970|promo,finale|d6f5 a7a8q e6f6 a8d8
2r5/5kp1/2B4p/4P2P/8/8/r4PP1/2R3K1 w - -|f8f7|c6d5 f7e7 c1c8 a2a1 g1h2|970|scop,finale|a1a5 c8c7 e7d8 c7g7
rq3kr1/ppp3bp/6p1/3Q2B1/3pP3/8/PPP2PPP/2R2RK1 w - -|e7f8|d5c5 f8e8 c5e7|970|m2|
3rr1k1/ppQ2ppp/5n2/8/8/P2q3P/1P3PP1/RN3RK1 b - -|c2c7|d3f1|980|presa|g1h2 d8d1 b1d2 f1g1
8/8/PK3pp1/1N2b3/8/1P4kp/8/8 w - -|h4h3|a6a7 h3h2 a7a8q|980|promo,finale|g6g5 a8h1 g5g4 b6c6
3r1r2/3n1pb1/5k1p/p1p1pNp1/PpQpPq2/1P1P4/1B1P1P2/3R1RK1 w - -|a6a5|c4a6 d7b6 a6b6 d8d6 b6d6|990|m3|
1kr5/5pp1/p1p1rn1p/1p1pN3/1P1P1q1P/P1P5/2Q2PP1/3RR1K1 w - -|e8e6|g2g3|1000|trapp|f4e4 e1e4 f6e4 c3c4
5k2/p4P1p/8/5N2/P1p2bP1/2p5/4K3/7B b - -|f3h1|c3c2|1010|promo,finale|h1c6 c2c1q a4a5 f4g5
5k2/pp1P1ppp/8/4p3/7P/P7/5PP1/3b2K1 b - -|d6d7|f8e7 d7d8q e7d8|1010|finale|f2f3 d8e7 g1f2 e5e4
2r3k1/5pp1/3p1b2/q2Pp3/4P3/5N1P/Q5P1/R5K1 b - -|f2a2|c8c1 a1c1 a5a2|1020|devia,sacr|g1h2 a2e2 c1e1 e2d3
2kr3r/p4pQ1/3Bb2p/8/2p1q3/8/PP3PPP/2K2B1R b - -|b1c1|e4e1 c1c2 e6f5 f1d3 f5d3|1030|m3|
2rrb2k/2p1b1p1/ppnqppB1/8/P2PQ3/2P1BN2/5PPP/3RR1K1 w - -|b7b6|e4h4 h8g8 h4h7 g8f8 h7h8|1030|m3,corr|
8/2pr4/5k1p/R4P2/P5P1/2P5/2rp2P1/3R2K1 b - -|c5a5|c2c1|1030|finale|a5a6 f6f7 a6h6 c1d1
2r1k2r/1ppbqpp1/6np/p3b3/6P1/2N1QN1P/PPP1P1P1/3RKB1R b Kk -|g3g4|e5g3 e1d2 g3f4 e3f4 g6f4|1040|inch|e2e3 f4g6 c3d5 e7c5
8/3R1ppk/7p/2p5/4P3/4BK1P/2p2P1P/r7 b - -|d8d7|a1a3|1050|finale|f3e2 a3e3 e2d2 e3e2
1r6/pp1R2p1/2p5/8/2Pb2k1/6q1/1P6/K7 b - -|a2a1|g3a3 a1b1 a3b2|1060|m2,finale|
r4rk1/pb1p1pp1/pq2p2p/3pPn1Q/3P2P1/2P2N1P/PP1N1P2/2R1R1K1 b - -|g2g4|g7g6 g4f5 g6h5|1060|trapp|g1h1 g8h7 b2b4 f8g8
2r3r1/1B1k1p2/p2Bp2p/1pR5/6Pn/8/PP3P1P/1K1R4 w - -|e7d7|d6f8 d7e8 c5c8|1060|m2,scop,devia|
6k1/4b1p1/ppB1P3/5r1p/1P1P4/2P3Qq/7P/2R3K1 b - -|e5g3|f5g5 c6g2 g5g3|1070|inch|h2g3 h3g3 c1f1 g3c3
6B1/1pq1r2p/5p1k/p5p1/P2P4/7b/2PQPP2/4K1R1 b - -|d5g8|c7h2 g1g5 f6g5|1070|forch|d2d3 h3g4 f2f3 h2g1
5b1r/1p2k1pp/3pb3/p5q1/2P5/3P4/P4KPP/4RB1R b - -|g3f2|g5f4 f2g1 f4d4 e1e3 d4e3|1080|m3|
1k6/8/5Np1/3BP3/4P2p/7P/3r2P1/2R3K1 w - -|b7b8|f6d7 b8a7 c1a1 d2a2 a1a2|1090|m3,finale|
6r1/3k1pb1/4p1pp/3pB3/3RR3/r7/5PPP/6K1 b - -|e1e4|a3a1 d4d1 a1d1 e4e1 d1e1|1100|m3,corr|
1k6/pp6/2r1NRQ1/3p4/1P6/6P1/5PK1/4q3 w - -|c8c6|f6f8 c6c8 f8c8 b8c8 g6e8|1100|m3,attira,devia|
2r5/1R3p1k/p3bQpp/q3P3/8/2P2N2/5PPP/6K1 b - -|b1b7|a5a1 b7b1 a1b1 f3e1 b1e1|1100|m3,corr|
4r2k/6pp/8/1Q6/2p1q3/P7/P5PP/2R4K b - -|c5b5|e4e1 c1e1 e8e1|1110|m2,sacr,corr,finale|
3R1b1r/4p1k1/5ppp/8/pN6/1qB1P1Q1/2R2PPP/6K1 b - -|b8g3|b3b1 c2c1 b1c1 d8d1 c1d1 c3e1 d1e1|1120|m4,devia,corr|
8/3k4/1P6/4K3/7p/4P3/8/8 b - -|e4e5|h4h3 b6b7 d7c7 b7b8q c7b8|1120|finale|e3e4 h3h2 e5f6 b8c8
8/p1n5/6p1/1p1PK2p/1P5k/P7/8/8 w - -|g3h4|d5d6 c7a8 d6d7 a8b6 d7d8q|1120|promo,finale|h4g4 d8d1 g4g3 d1d3
r1k2r2/1ppb2R1/4p2Q/p2p4/3P1q2/2P5/5P2/R3B1K1 w - -|e4f4|h6f4 f8f4 g7g8|1120|infi|d7e8 g8e8 c8d7 e8a8
2rqkb1r/1p2np2/p1p1b2p/4N1pQ/1n1Pp3/PBN1B3/1PP2PPP/3R1RK1 w k -|d5e4|h5f7 e6f7 b3f7|1150|m2,sgom,sacr|
r1bq1rk1/ppp3bp/2np1p1p/8/3PQ3/3B1N1P/PPP2PP1/RN2K2R w KQ -|e7f6|e4h7|1180|presa|g8f7 d3g6 f7e6 e1g1
R1QRb1k1/5ppp/p4n2/8/2N5/5N2/p3rPPP/6K1 w - -|b3a2|d8e8 e2e8 c8e8 f6e8 a8e8|1220|m3,sacr,corr|
4kb1r/3bppp1/1q5p/p2pPn2/5BQ1/1P1P4/P1r2PPP/4KB1R b k -|h4g4|b6f2 e1d1 f5e3 f4e3 d7g4 f1e2 f2e2|1220|m4,scop,sacr,devia|
1r2kr2/3qbp2/p1p2Q2/2pp2Bp/P7/2P2N1P/1P3PP1/4R1K1 w - -|d8b8|e1e7 e8d8 e7d7 d8d7 f3e5 d7c8 f6c6|1220|m4,scop,attira,devia|
r1b1kr2/pp3pQp/2qnp2B/8/8/8/PPP1BPPP/3R1RK1 w q -|e4d6|g7f8 e8d7 f8f7 d7d8 h6g5|1230|m3,devia|
5rk1/1R4pp/4p3/8/8/3K4/p7/3R4 b - -|e3d3|f8d8 d3c2 d8d1 b7b8 g8f7|1240|promo,finale|c2d1 a2a1q d1c2 a1d4
6k1/5ppp/3p4/8/2p3B1/2P4Q/p1qB1PPP/1r2R1K1 w - -|a3a2|g4d1|1250|forch|f7f5 d1c2 b1e1 d2e1
6k1/1p3pp1/1R6/Q2p3p/P2Pq2P/5N2/2r2PP1/6K1 w - -|c8c2|a5a8 c2c8 a8c8 e4e8 c8e8 g8h7 f3g5|1260|m4|
8/2R3pk/2p4p/p1P4P/P3N3/2Pr1pP1/5K2/8 w - -|g8h7|e4f6 h7h8 c7c8 d3d8 c8d8|1300|m3,corr,finale|
8/3Q2pp/p5k1/P4p2/2P5/8/1P1B4/1K6 w - -|f7g6|d7e6 g6h5 e6f5 h5h4 d2e1|1380|m3,devia,finale|
5rk1/pbp2p1p/4pBp1/1pq1P1Q1/4n3/PB2P3/2Pr1PPP/R3R1K1 w - -|c3e4|g5h6 e4f6 e5f6 f8d8 h6g7|1430|m3|
3rkbQ1/4ppp1/2p5/4P3/1P1P1P2/q1P3Pr/7P/2R2RK1 b - -|f2f1|a3b2|1460|forch|f1f2 b2c1 g1g2 h3h6
3k1b1r/4p1pp/1N2pn2/p3N3/1p6/6B1/P4PPP/5RK1 w - -|e8d8|f1c1 f6e4 c1c8|1510|m2|
3r1r2/1pq2pk1/p3pnp1/P2p3p/2pPn3/2P1PNbP/1PB1QPP1/R1B2R1K b - -|e1f1|g3f2 f1f2 e4g3 h1g1 g3e2|1520|forch,sacr|f2e2 f6e4 c1d2 f7f6
8/2k2p2/6pp/2p1p3/2P2nP1/4K3/r4P2/8 b - -|d2e3|f7f5 g4f5 g6f5 e3f3 a2a3|1600|m3,finale|
r3kb1r/pp3ppp/2pp4/4p3/4P1n1/1QNP1q2/PP1P1P1P/R1B2RK1 b kq -|d1f1|f3h3 b3e6 f7e6 f1e1 h3h2 g1f1 h2f2|1610|m4|
4rrk1/1p6/p5p1/P2P1Qp1/2p4p/2P1n3/1PB1K1P1/3R2Bq b - -|f1e2|h1g2 g1f2 e3f1 c2e4 e8e4 f5e4 g2f2|1720|m4,scop,devia,sacr|
2b1R2N/2k2Bpp/2p2q2/2b5/Q7/P7/1r3PPP/5RK1 b - -|e1e8|f6f2 f1f2 b2b1 a4d1 b1d1 e8e1 d1e1|1780|m4,sacr,corr|
5rk1/1Q3pp1/p1R5/8/4q3/6P1/1P3P1P/6K1 b - -|g2g1|f8d8 c6c8 e4b7 c8d8 g8h7|1810|finale|d8d2 b7e4 d2d7 f7f6
2krr3/2p5/2p3p1/Qp6/4p1q1/1bPp2P1/1P1R1P2/4K2R w - -|d7c8|h1h7 g4e2 d2e2 b3f7 h7f7 e8e7 f7e7|1850||d3d2 e2d2 c8b7 e7c7`.split('\n');
