import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '../../Firebase/FirebaseConfig';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarStats.css';
import Navbar from '../Navbar/Navbar';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import '../../utils/THSarabunFont';

const CalendarStats = () => {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(null);
  const [total, setTotal] = useState(0);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const monthsTH = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  useEffect(() => {
    setLoading(true);

    const date = selectedDate || today;
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let startDate, endDate;

    if (selectedDate) {
      startDate = new Date(year, month, day, 0, 0, 0);
      endDate = new Date(year, month, day, 23, 59, 59);
    } else {
      startDate = new Date(year, month, 1);
      endDate = new Date(year, month, daysInMonth, 23, 59, 59);
    }

    const q = query(
      collection(db, 'UserOrders'),
      where('orderdate', '>=', Timestamp.fromDate(startDate)),
      where('orderdate', '<=', Timestamp.fromDate(endDate))
    );

  const unsubscribe = onSnapshot(q, snapshot => {
    let totalSum = 0;
    const orderList = [];

    snapshot.forEach(doc => {
      const data = doc.data();

      if (data.orderstatus === 'cancelled') return;

      const payment = parseFloat(data.paymenttotal || '0');
      totalSum += isNaN(payment) ? 0 : payment;

      orderList.push({
        orderid: data.orderid || '-',
        ordername: data.ordername || '-',
        date: data.orderdate?.toDate().toLocaleString('th-TH'),
        payment: data.orderpayment || '-',
        total: data.paymenttotal || '0.00',
      });
    });

    setOrders(orderList);
    setTotal(totalSum);
    setLoading(false);
  }, (error) => {
    console.error('เกิดข้อผิดพลาดในการดึงข้อมูล:', error);
    setOrders([]);
    setTotal(0);
    setLoading(false);
  });


    return () => unsubscribe();
  }, [selectedDate]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('THSarabunNew');
    doc.setFontSize(18);

    const title = selectedDate
      ? `รายงานรายวัน ${selectedDate.getDate()} ${monthsTH[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`
      : `รายงานรายเดือน ${monthsTH[today.getMonth()]} ${today.getFullYear()}`;
    doc.text(title, 14, 20);

    autoTable(doc, {
      head: [['Date', 'Order number', 'Customer', 'How to pay', 'Amount']],
      body: orders.map(item => [
        item.date,
        item.orderid,
        item.ordername,
        item.payment,
        parseFloat(item.total).toFixed(2) + ' บาท',
      ]),
      startY: 30,
      styles: {
        font: 'THSarabunNew',
        fontSize: 14,
      },
      headStyles: {
        font: 'THSarabunNew',
        fontSize: 14,
        fillColor: [230, 230, 250],
        textColor: [0, 0, 0],
      }
    });

    doc.setFontSize(14);
    doc.text(`ยอดรวม: ${total.toLocaleString()} บาท`, 14, doc.lastAutoTable.finalY + 10);
    doc.save(`รายงาน_${selectedDate ? selectedDate.getDate() : 'ทั้งเดือน'}_${today.getMonth() + 1}_${today.getFullYear()}.pdf`);
  };

  return (
    <>
      <Navbar />
      <div className="calendar-stats">
        <h2>ยอดรวมจากคำสั่งซื้อ (UserOrders)</h2>

        <div className="calendar-box">
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
            locale="th-TH"
          />
          <button onClick={() => setSelectedDate(null)} className="reset-btn">
            ล้างวันที่ (ดูทั้งเดือน)
          </button>
        </div>

        <div className="result">
          {loading ? 'กำลังโหลด...' : (
            <>
              ยอดรวม: <strong>{total.toLocaleString()} บาท</strong>
            </>
          )}
        </div>

        <button className="pdf-button" onClick={handleExportPDF} disabled={loading || orders.length === 0}>
          บันทึกเป็น PDF
        </button>

        <hr style={{ margin: '20px 0' }} />

        <h3>คำสั่งซื้อที่พบ:</h3>
        {loading ? (
          <p style={{ textAlign: 'center' }}>กำลังโหลดข้อมูล...</p>
        ) : orders.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'gray' }}>ไม่พบรายการ</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>วันที่</th>
                <th>เลขที่สั่งซื้อ</th>
                <th>ชื่อลูกค้า</th>
                <th>วิธีชำระ</th>
                <th>ยอดเงิน</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((item, i) => (
                <tr key={i}>
                  <td>{item.date}</td>
                  <td>{item.orderid}</td>
                  <td>{item.ordername}</td>
                  <td>{item.payment}</td>
                  <td>{parseFloat(item.total).toFixed(2)} บาท</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default CalendarStats;
