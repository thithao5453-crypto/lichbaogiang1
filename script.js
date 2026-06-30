// ==========================================================================
// HỆ THỐNG LOGIC ĐIỀU KHIỂN CLIENT - PHIÊN BẢN WEBSITE ĐỘC LẬP CHẠY FETCH API
// ==========================================================================


// ĐƯỜNG DẪN KẾT NỐI API SERVER ĐẾN GOOGLE APPS SCRIPT
const URL_API_SERVER = "https://script.google.com/macros/s/AKfycbz1CsLCOzURZ35XZQkvaAMYOsgUMvWVCUBhhumPOKf5T_77NB4ToWFC7WYN0cG4sYRy/exec";

let hotInstance = null;
let nguonDuLieuHeThong = { namHoc: [], banDoHeThong: {} };
let phienDangNhapHienTai = { nam: "", truong: "", gv: "" };

// TỰ ĐỘNG KÍCH HOẠT KHI MỞ TRANG WEB
document.addEventListener("DOMContentLoaded", function() {
    khoiTaoLayDanhMucBanDau();
    XayDungDanhSachTuanForm();
});

// 🔄 HÀM GỌI DỮ LIỆU DANH MỤC BAN ĐẦU (NĂM HỌC, TRƯỜNG, GIÁO VIÊN)
function khoiTaoLayDanhMucBanDau() {
    hienThiThongBao("🔄 Đang kết nối máy chủ dữ liệu trường THCS Mỹ Phước...", "success");
    
    fetch(URL_API_SERVER, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ hanhDong: "GET_LIST_DATA" })
    })
    .then(response => response.json())
    .then(data => {
        if(data) {
            nguonDuLieuHeThong = data;
            NapDuLieuVaoSelectNamHoc(data.namHoc);
            hienThiThongBao("✔ Kết nối máy chủ thông suốt thành công!", "success");
            setTimeout(() => anThongBao(), 2000);
        }
    })
    .catch(error => {
        console.error("Lỗi:", error);
        hienThiThongBao("❌ Lỗi kết nối API Server. Hãy kiểm tra lại cấu hình CORS hoặc bản Deploy Apps Script!", "error");
    });
}

// Nạp mảng Năm học vào Select box và cài đặt sự kiện thay đổi dữ liệu liên đới
// Nạp mảng Năm học vào Select box và cài đặt sự kiện thay đổi dữ liệu liên đới
function NapDuLieuVaoSelectNamHoc(arrNam) {
    const selectNam = document.getElementById("namHoc");
    if (!selectNam) return;
    
    selectNam.innerHTML = '<option value="">-- Chọn Năm Học --</option>';
    if (arrNam && Array.isArray(arrNam)) {
        arrNam.forEach(nam => {
            selectNam.innerHTML += `<option value="${nam}">${nam}</option>`;
        });
    }

    // Tạo sự kiện khi chọn Năm học -> Mở khóa và nạp Trường học
    selectNam.onchange = function() {
        const namChon = this.value;
        const selectTruong = document.getElementById("truongHoc");
        const selectGv = document.getElementById("giaoVien");
        
        if (!selectTruong || !selectGv) return;
        
        selectTruong.innerHTML = '<option value="">-- Chọn Trường --</option>';
        selectGv.innerHTML = '<option value="">-- Chọn Giáo viên --</option>';
        selectGv.disabled = true;

        // BẪY LỖI AN TOÀN: Nếu chưa chọn năm học hoặc dữ liệu tổng bị trống thì dừng lại luôn
        if (!namChon || !nguonDuLieuHeThong || !nguonDuLieuHeThong.banDoHeThong) {
            selectTruong.disabled = true;
            return;
        }

        // Kiểm tra xem năm học đó có tồn tại trong banDoHeThong không trước khi lấy thuộc tính
        const thongTinNam = nguonDuLieuHeThong.banDoHeThong[namChon];
        if (!thongTinNam) {
            selectTruong.disabled = true;
            return;
        }

        const cacTruong = Object.keys(thongTinNam);
        cacTruong.forEach(t => {
            selectTruong.innerHTML += `<option value="${t}">${t}</option>`;
        });
        selectTruong.disabled = false;
    };

    // Tạo sự kiện khi chọn Trường học -> Mở khóa và nạp danh sách Giáo viên
    const selectTruongHoc = document.getElementById("truongHoc");
    if (selectTruongHoc) {
        selectTruongHoc.onchange = function() {
            const namChon = document.getElementById("namHoc").value;
            const truongChon = this.value;
            const selectGv = document.getElementById("giaoVien");

            if (!selectGv) return;
            selectGv.innerHTML = '<option value="">-- Chọn Giáo viên --</option>';
            
            if (!truongChon || !nguonDuLieuHeThong || !nguonDuLieuHeThong.banDoHeThong || !nguonDuLieuHeThong.banDoHeThong[namChon]) {
                selectGv.disabled = true;
                return;
            }

            const danhSachGv = nguonDuLieuHeThong.banDoHeThong[namChon][truongChon] || [];
            danhSachGv.forEach(gv => {
                selectGv.innerHTML += `<option value="${gv}">${gv}</option>`;
            });
            selectGv.disabled = false;
        };
    }
}
// Tạo danh sách 37 tuần báo giảng tự động vào ô chọn tuần
function XayDungDanhSachTuanForm() {
    const selectTuan = document.getElementById("tuanChon");
    selectTuan.innerHTML = "";
    for (let i = 1; i <= 37; i++) {
        selectTuan.innerHTML += `<option value="${i}">Tuần ${i}</option>`;
    }
}

// 🔐 XỬ LÝ ĐĂNG NHẬP THÀNH VIÊN
function xuLyDangNhap() {
    const nam = document.getElementById("namHoc").value;
    const truong = document.getElementById("truongHoc").value;
    const gv = document.getElementById("giaoVien").value;
    const mk = document.getElementById("matKhau").value;

    if(!nam || !truong || !gv || !mk) {
        hienThiThongBao("⚠ Vui lòng nhập đầy đủ thông tin và mật khẩu khẩu đăng nhập!", "error");
        return;
    }

    hienThiThongBao("🔒 Đang xác thực thông tin tài khoản giáo viên...", "success");

    fetch(URL_API_SERVER, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ hanhDong: "DANG_NHAP", namHoc: nam, truongHoc: truong, giaoVien: gv, matKhau: mk })
    })
    .then(res => res.json())
    .then(data => {
        if(data && data.thanhCong) {
            hienThiThongBao(`✔ Xin chào thầy/cô ${gv}. Đăng nhập thành công!`, "success");
            phienDangNhapHienTai = { nam: nam, truong: truong, gv: gv };
            
            // Hiện vùng làm việc và ẩn bảng đăng nhập
            document.getElementById("workspacePanel").style.display = "block";
            document.querySelector(".login-panel").style.disabled = true; 
            
            // Khởi tạo bảng Handsontable rỗng
            KhoiTaoGiaoDienBangGiaTri();
            // Tải dữ liệu báo giảng tuần 1 về bảng luôn
            taiDuLieuBaoGiangTheoTuan();
        } else {
            hienThiThongBao(`❌ Mật khẩu nhập liệu chưa chính xác! Vui lòng thử lại.`, "error");
        }
    })
    .catch(err => {
        hienThiThongBao("❌ Lỗi xác thực hệ thống!", "error");
    });
}

// 📊 KHỞI TẠO BẢNG NHẬP LIỆU HANDSONTABLE
function KhoiTaoGiaoDienBangGiaTri() {
    const containerGrid = document.getElementById("gridBaoGiang");
    containerGrid.innerHTML = ""; // Xóa dữ liệu cũ nếu có
    
    hotInstance = new Handsontable(containerGrid, {
        data: Array.from({ length: 15 }, () => Array(8).fill("")), // Mảng trống 15 dòng, 8 cột
        rowHeaders: true,
        colHeaders: ["Thứ/Ngày", "Buổi", "Tiết Đọc", "Lớp Học", "Môn Học", "Tên Bài Dạy", "Thiết Bị Dạy Học", "Ghi Chú"],
        stretchH: "all",
        width: "100%",
        height: 450,
        licenseKey: "non-commercial-and-evaluation"
    });
}

// 📥 TẢI DỮ LIỆU BÁO GIẢNG THEO TUẦN VỀ BẢNG
function taiDuLieuBaoGiangTheoTuan() {
    const tuanNum = document.getElementById("tuanChon").value;
    hienThiThongBao(`🔄 Đang tải lịch báo giảng Tuần ${tuanNum}...`, "success");

    fetch(URL_API_SERVER, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
            hanhDong: "TAI_DU_LIEU_FORM",
            nam: phienDangNhapHienTai.nam,
            truong: phienDangNhapHienTai.truong,
            gv: phienDangNhapHienTai.gv,
            tuanNum: tuanNum
        })
    })
    .then(res => res.json())
    .then(data => {
        if(data && data.dataGrid) {
            hotInstance.loadData(data.dataGrid); // Đổ dữ liệu từ mảng Sheets vào bảng web
            hienThiThongBao(`✔ Đã hiển thị lịch báo giảng tuần ${tuanNum}!`, "success");
            setTimeout(() => anThongBao(), 2000);
        }
    })
    .catch(err => hienThiThongBao("❌ Không thể nạp dữ liệu tuần này từ máy chủ!", "error"));
}

// 💾 LƯU DỮ LIỆU BÁO GIẢNG VỀ GOOGLE SHEETS
function xuLyLuuBaoGiang() {
    const tuanNum = document.getElementById("tuanChon").value;
    const dataHienTai = hotInstance.getData(); // Lấy toàn bộ mảng dữ liệu đang hiển thị trên web
    
    hienThiThongBao(`💾 Đang tiến hành lưu đồng bộ lịch tuần ${tuanNum} lên hệ thống...`, "success");

    fetch(URL_API_SERVER, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
            hanhDong: "LUU_BAO_GIANG",
            nam: phienDangNhapHienTai.nam,
            truong: phienDangNhapHienTai.truong,
            gv: phienDangNhapHienTai.gv,
            thongTinThoiGian: { tuanVal: tuanNum },
            dataGrid: dataHienTai,
            mangMaTranAnBuoi: [] // Tham số ma trận ẩn buổi nếu có
        })
    })
    .then(res => res.text())
    .then(msg => {
        hienThiThongBao("✔ Đã đồng bộ dữ liệu và cập nhật lịch báo giảng thành công vĩnh viễn!", "success");
        setTimeout(() => anThongBao(), 3000);
    })
    .catch(err => hienThiThongBao("❌ Tiến trình lưu lịch thất bại, vui lòng kiểm tra mạng!", "error"));
}

// 🖨️ XỬ LÝ XUẤT BAN IN PDF
function xuLyInAnPDF() {
    hienThiThongBao("🖨️ Đang yêu cầu máy chủ tạo tệp xuất bản in PDF...", "success");
    // Thầy triển khai tích hợp hàm gọi xuLyTaoBanInPDF bên phía Apps Script ở đây nếu cần
}

// ⚙️ TIỆN ÍCH HIỂN THỊ THÔNG BÁO REALTIME TRÊN GIAO DIỆN
function hienThiThongBao(noiDung, loai) {
    const bar = document.getElementById("statusBar");
    bar.style.display = "block";
    bar.className = `status-bar ${loai === "success" ? "status-success" : "status-error"}`;
    bar.innerHTML = noiDung;
}

function anThongBao() {
    document.getElementById("statusBar").style.display = "none";
}