export const environment = {
    production: true,

    // ===== 1. MÔI TRƯỜNG LAPTOP (CODE DẠO TRÊN MÁY TÍNH) =====
    // Khi đang code và test trên laptop, hãy MỞ COMMENT 2 dòng dưới đây và ĐÓNG phần (2):
    apiUrl: 'http://localhost:8386',
    feUrl: 'http://localhost:4200',

    // ===== 2. MÔI TRƯỜNG MẠNG LAN (LẤY ĐIỆN THOẠI QUÉT QR TEST PWA) =====
    // Khi muốn lấy điện thoại thật ra quét QR, hãy ĐÓNG COMMENT phần (1) và MỞ 2 dòng dưới đây:
    // apiUrl: 'http://192.168.1.232:8386',
    // feUrl: 'http://192.168.1.232:4200'
};
