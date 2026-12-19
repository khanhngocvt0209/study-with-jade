'use strict';

window.tenseBank = [
  {
    id: 'present-simple',
    name: 'Hiện tại đơn',
    english: 'Present simple',
    use: 'Thói quen, quy trình, sự thật và lịch cố định.',
    form: ['S + V1/V-s/es', 'S + do/does not + V1', 'Do/Does + S + V1?'],
    be: 'Với be: am/is/are. Thêm not để phủ định và đảo am/is/are lên đầu để hỏi.',
    clues: 'usually, every Monday, twice a week, on weekdays',
    example: 'Our team inspects every shipment on arrival.',
    meaning: 'Đội của chúng tôi kiểm tra mọi lô hàng khi hàng đến.',
    compare: 'a routine → We check orders every morning. · a temporary action → We’re checking this order now.',
    questions: [
      ['The warehouse team ___ stock every Monday.', 'counts', 'is counting', 'counted', 'has counted', 'Every Monday diễn tả việc lặp lại. The warehouse team đi với counts.'],
      ['This machine ___ without a safety guard. That is how it is designed.', 'does not operate', 'did not operate', 'is not operating', 'has not operated', 'Câu sau cho biết đây là đặc điểm của máy. Sau does not dùng operate.'],
      ['How often ___ you check the inventory in a normal week?', 'do', 'did', 'are', 'have', 'How often hỏi về tần suất thông thường. Dùng Do + you + check?'],
      ['According to the regular timetable, the shuttle ___ the office at 8 a.m. every weekday.', 'leaves', 'left', 'has left', 'was leaving', 'Lịch chạy thường lệ dùng hiện tại đơn. The shuttle là chủ ngữ số ít.'],
      ['The main reception desk ___ on the ground floor.', 'is', 'are', 'has', 'does', 'Vị trí cố định dùng be ở hiện tại. The main reception desk là số ít.'],
      ['At this company, all purchase requests ___ approval as part of the standard process.', 'require', 'required', 'are requiring', 'requires', 'Quy trình thường lệ dùng hiện tại đơn. All purchase requests là số nhiều nên dùng require.']
    ]
  },
  {
    id: 'present-continuous',
    name: 'Hiện tại tiếp diễn',
    english: 'Present continuous',
    use: 'Việc đang diễn ra lúc nói hoặc tình huống tạm thời quanh thời điểm hiện tại.',
    form: ['S + am/is/are + V-ing', 'S + am/is/are not + V-ing', 'Am/Is/Are + S + V-ing?'],
    clues: 'right now, at the moment, currently, this week (nếu nói về tình huống tạm thời)',
    example: 'We are checking the damaged cartons right now.',
    meaning: 'Chúng tôi đang kiểm tra các thùng hàng bị hỏng.',
    compare: 'I’m checking the figures now. · I know the answer. Các động từ chỉ trạng thái như know thường dùng dạng đơn.',
    questions: [
      ['Please wait a moment. The technician ___ the printer right now.', 'is repairing', 'repairs', 'repaired', 'has repaired', 'Please wait và right now cho thấy việc sửa máy đang diễn ra.'],
      ['We normally work upstairs, but we ___ the meeting room as a temporary office this week.', 'are using', 'use', 'used', 'have used', 'Normally nêu thói quen, còn this week và temporary chỉ sự thay đổi tạm thời.'],
      ['Why ___ the forklift moving right now? Is something blocking it?', 'isn’t', 'doesn’t', 'hasn’t', 'didn’t', 'Câu hỏi về hành động đang diễn ra dùng Is/Isn’t + the forklift + moving?'],
      ['Could you call back? I ___ a customer at the moment.', 'am helping', 'help', 'helped', 'had helped', 'At the moment cùng lời nhờ gọi lại cho thấy người nói đang bận giúp khách.'],
      ['___ the drivers unloading the truck now, or are they still waiting?', 'Are', 'Do', 'Have', 'Did', 'Unloading đi sau Are + chủ ngữ số nhiều trong câu hỏi ở hiện tại tiếp diễn.'],
      ['Don’t go into the studio. The team ___ a video in there right now.', 'is filming', 'films', 'filmed', 'has filmed', 'Lời nhắc và right now cho biết họ đang quay video.']
    ]
  },
  {
    id: 'past-simple',
    name: 'Quá khứ đơn',
    english: 'Past simple',
    use: 'Việc đã kết thúc trong một thời điểm hoặc một khoảng thời gian đã qua.',
    form: ['S + V2/V-ed', 'S + did not + V1', 'Did + S + V1?'],
    be: 'Với be: was/were. Dùng wasn’t/weren’t và Was/Were + S? để phủ định hoặc đặt câu hỏi.',
    clues: 'yesterday, last Friday, two days ago, in 2024',
    example: 'We found eight defective jackets yesterday.',
    meaning: 'Hôm qua chúng tôi phát hiện tám áo khoác bị lỗi.',
    compare: 'We found eight defects yesterday. · We have found eight defects so far. So far tính đến hiện tại.',
    questions: [
      ['The supplier ___ the samples two days ago.', 'sent', 'sends', 'has sent', 'is sending', 'Two days ago là thời điểm đã qua. Send có V2 là sent.'],
      ['We did not ___ the final invoice yesterday.', 'receive', 'received', 'receives', 'receiving', 'Sau did not dùng V1 receive.'],
      ['___ you check the carton labels last Friday?', 'Did', 'Do', 'Have', 'Were', 'Last Friday đã kết thúc. Dùng Did + you + check?'],
      ['Both invoices ___ incorrect when we received them last week.', 'were', 'are', 'was', 'have been', 'Last week là mốc đã qua. Both invoices là số nhiều nên dùng were.'],
      ['The team ___ a replacement supplier in April 2024.', 'chose', 'choose', 'has chosen', 'chooses', 'April 2024 là mốc đã qua. Choose → chose → chosen.'],
      ['The driver signed the delivery note and then ___ it to reception yesterday.', 'took', 'takes', 'has taken', 'is taking', 'Hai hành động nối tiếp cùng xảy ra hôm qua. V2 của take là took.']
    ]
  },
  {
    id: 'past-continuous',
    name: 'Quá khứ tiếp diễn',
    english: 'Past continuous',
    use: 'Hành động đang diễn ra tại một mốc quá khứ hoặc làm bối cảnh cho một sự kiện khác.',
    form: ['S + was/were + V-ing', 'S + was/were not + V-ing', 'Was/Were + S + V-ing?'],
    clues: 'at that moment, was/were … when …, while … (kiểm tra hành động nào đang diễn ra)',
    example: 'I was checking the packing list when the driver called.',
    meaning: 'Tôi đang kiểm tra phiếu đóng gói thì tài xế gọi.',
    compare: 'I was checking the list when she called. · After she called, I checked the list. Câu sau kể hai việc nối tiếp.',
    questions: [
      ['I ___ the packing list when the driver called. I had to put my pen down to answer.', 'was checking', 'checked', 'am checking', 'have checked', 'Kiểm tra đang diễn ra thì cuộc gọi xen vào.'],
      ['At exactly 10 a.m. yesterday, the staff ___ the truck. They started at 9:45 and finished at 10:15.', 'were unloading', 'unloaded', 'are unloading', 'have unloaded', '10 giờ nằm giữa lúc bắt đầu và kết thúc. The staff ở đây chỉ nhiều người, nên dùng were unloading.'],
      ['___ you speaking to the supplier when the line went dead?', 'Were', 'Did', 'Have', 'Are', 'Cuộc nói chuyện đang diễn ra thì mất kết nối. Dùng Were + you + speaking?'],
      ['The scanner ___ when I tried to use it. It was still out of order ten minutes later.', 'wasn’t working', 'isn’t working', 'hasn’t worked', 'won’t work', 'Máy đang ở tình trạng không hoạt động tại thời điểm tôi thử trong quá khứ.'],
      ['While the buyers ___ prices, the sales team was checking product specifications.', 'were comparing', 'compare', 'have compared', 'are comparing', 'Hai việc diễn ra song song trong bối cảnh quá khứ.'],
      ['I couldn’t take notes because I ___ at the time.', 'was driving', 'drive', 'am driving', 'have driven', 'Việc lái xe đang diễn ra tại lúc không thể ghi chú.']
    ]
  },
  {
    id: 'present-perfect',
    name: 'Hiện tại hoàn thành',
    english: 'Present perfect',
    use: 'Việc vừa hoàn tất có liên hệ hiện tại, kết quả tính đến bây giờ hoặc trạng thái bắt đầu trong quá khứ và còn tiếp tục.',
    form: ['S + have/has + V3', 'S + have/has not + V3', 'Have/Has + S + V3?'],
    clues: 'so far, up to now, yet, already, since + mốc, for + khoảng thời gian còn tiếp tục',
    example: 'We have inspected three cartons so far.',
    meaning: 'Tính đến giờ chúng tôi đã kiểm tra ba thùng.',
    compare: 'She has worked here since 2022. · She worked here from 2022 to 2024. Chỉ câu đầu cho biết cô ấy vẫn làm ở đây.',
    questions: [
      ['So far, the team ___ three cartons. There are two more to check.', 'has inspected', 'inspects', 'inspected', 'had inspected', 'So far và hai thùng còn lại nối kết kết quả với hiện tại.'],
      ['I ___ the final invoice yet, so I can’t process the payment.', 'haven’t received', 'don’t receive', 'hadn’t received', 'wasn’t receiving', 'Yet và kết quả hiện tại I can’t process the payment chỉ việc vẫn chưa xảy ra.'],
      ['___ the customer approved the new design yet?', 'Has', 'Does', 'Is', 'Will', 'Công thức câu hỏi là Has + the customer + approved?'],
      ['The company ___ this warehouse since 2022 and still owns it today.', 'has owned', 'owns', 'owned', 'is owning', 'Since 2022 cùng still owns cho thấy trạng thái kéo dài đến hiện tại.'],
      ['Up to now, no one ___ a reply to our request.', 'has sent', 'sends', 'had sent', 'is sending', 'Up to now tính đến hiện tại. No one đi với has và V3 sent.'],
      ['The two drivers ___ all their deliveries so far today.', 'have completed', 'complete', 'completed', 'had completed', 'So far today xét kết quả trong ngày tính đến hiện tại. Chủ ngữ số nhiều đi với have.']
    ]
  },
  {
    id: 'past-perfect',
    name: 'Quá khứ hoàn thành',
    english: 'Past perfect',
    use: 'Việc đã xảy ra trước một mốc hoặc một sự kiện khác trong quá khứ.',
    form: ['S + had + V3', 'S + had not + V3', 'Had + S + V3?'],
    clues: 'by the time + mốc quá khứ, already/yet khi nhìn từ một thời điểm đã qua',
    example: 'The carrier had left by the time we found the missing carton.',
    meaning: 'Đến lúc chúng tôi tìm thấy thùng bị thiếu thì đơn vị vận chuyển đã rời đi.',
    compare: 'The carrier left at noon. · By the time we arrived at one, the carrier had already left.',
    questions: [
      ['By the time we arrived yesterday, the driver ___ already left.', 'had', 'has', 'was', 'will have', 'Tài xế rời đi trước lúc chúng tôi đến. Dùng had + V3 left.'],
      ['The customer requested a refund because the seller ___ the goods by the agreed deadline.', 'had not dispatched', 'has not dispatched', 'does not dispatch', 'is not dispatching', 'Hạn gửi hàng đã qua trước khi khách yêu cầu hoàn tiền.'],
      ['___ you checked the tracking number before you called the courier yesterday?', 'Had', 'Have', 'Did', 'Were', 'Câu hỏi về lần kiểm tra trước cuộc gọi trong quá khứ. Had + you + checked?'],
      ['When I opened the order file yesterday, I saw that Anna ___ the quantity the day before.', 'had changed', 'has changed', 'changes', 'is changing', 'Anna đổi số lượng trước lúc người nói mở file hôm qua.'],
      ['The samples were ready when we got there. The technician ___ them earlier that morning.', 'had prepared', 'has prepared', 'prepares', 'is preparing', 'Việc chuẩn bị hoàn tất trước lúc chúng tôi đến.'],
      ['When the supplier finally replied last Friday, we ___ already found a backup supplier.', 'had', 'have', 'are', 'would', 'Tìm được nhà cung cấp dự phòng trước lúc nhận phản hồi. Dùng had + V3 found.']
    ]
  },
  {
    id: 'future-simple',
    name: 'Tương lai đơn',
    english: 'Future simple · will',
    use: 'Lời hứa, quyết định ngay lúc nói hoặc dự đoán. Với kế hoạch đã định, có thể gặp be going to hoặc hiện tại tiếp diễn chỉ sự sắp xếp.',
    form: ['S + will + V1', 'S + will not + V1', 'Will + S + V1?'],
    clues: 'tomorrow, next week, soon có thể chỉ tương lai. Xem câu có mang ý hứa, quyết định hay dự đoán không.',
    example: 'I’ll send you the updated delivery schedule before 5 p.m.',
    meaning: 'Tôi sẽ gửi cho bạn lịch giao hàng cập nhật trước 5 giờ chiều.',
    compare: 'I’ll call them now. · I’m meeting the supplier tomorrow. Câu đầu là quyết định mới, câu sau là lịch đã sắp xếp.',
    questions: [
      ['A: We need someone to call the courier. B: I ___ them now.', 'will call', 'called', 'have called', 'was calling', 'Người nói vừa quyết định gọi. Dùng will + V1.'],
      ['I promise I ___ the revised quotation by noon tomorrow.', 'will send', 'sent', 'had sent', 'was sending', 'I promise giới thiệu một lời hứa về việc sẽ làm.'],
      ['___ you send me the tracking number as soon as you have it?', 'Will', 'Did', 'Have', 'Are', 'Will you + V1? là cách nhờ người nghe làm việc trong tương lai.'],
      ['Don’t worry. I ___ share your contact details with anyone, I promise.', 'won’t', 'didn’t', 'haven’t', 'wasn’t', 'Lời hứa không làm việc gì dùng won’t + V1.'],
      ['I think delivery costs ___ next quarter, but we don’t know for sure.', 'will rise', 'rose', 'had risen', 'were rising', 'I think và next quarter cho thấy đây là dự đoán.'],
      ['We will ___ the new delivery date once the carrier replies.', 'confirm', 'confirmed', 'confirms', 'confirming', 'Sau will dùng V1 confirm. Với mệnh đề thời gian sau once, dùng hiện tại đơn replies.']
    ]
  }
];

window.tenseMix = {
  'present-simple': [
  ['The call centre ___ enquiries until 6 p.m. every weekday. That is its regular schedule.', 'handles', 'is handling', 'handled', 'has handled', 'Every weekday và regular schedule chỉ lịch làm việc thường lệ.'],
    ['Our supplier usually ___ invoices by email, except when a customer requests paper copies.', 'sends', 'is sending', 'sent', 'has sent', 'Usually và ngoại lệ mô tả quy trình thông thường.']
  ],
  'present-continuous': [
    ['Normally we ship from Leeds, but while that site is closed, we ___ orders from York.', 'are shipping', 'shipped', 'had shipped', 'have shipped', 'While that site is closed nói về cách làm tạm thời hiện nay.'],
    ['The manager can’t come to the phone. She ___ a candidate right now.', 'is interviewing', 'interviews', 'interviewed', 'has interviewed', 'Người quản lý đang phỏng vấn nên không thể nghe điện thoại.']
  ],
  'past-simple': [
    ['We ___ the order on 3 June last year.', 'placed', 'place', 'have placed', 'are placing', 'Ngày 3 tháng 6 năm ngoái là mốc đã kết thúc.'],
    ['Did they send the revised invoice? Yes, we ___ it last Tuesday.', 'received', 'receive', 'have received', 'are receiving', 'Last Tuesday đặt lần nhận hóa đơn vào một thời điểm đã qua.']
  ],
  'past-continuous': [
    ['At 2:15 yesterday, the technician ___ the server. The work started at 2 and finished at 2:30.', 'was testing', 'has tested', 'is testing', 'had tested', 'Việc kiểm tra đang diễn ra đúng lúc 2:15.'],
    ['I ___ a quote when the power went out. I lost the draft and had to start again.', 'was writing', 'wrote', 'had written', 'have written', 'Bản báo giá đang viết dở thì mất điện.']
  ],
  'present-perfect': [
    ['We ___ no complaints so far this month.', 'have received', 'received', 'had received', 'receive', 'So far this month tính số phàn nàn đến thời điểm nói.'],
    ['Our office ___ at this address since 2021 and we plan to stay here.', 'has been', 'was', 'is being', 'had been', 'Since 2021 và plan to stay cho biết văn phòng vẫn ở địa chỉ này.']
  ],
  'past-perfect': [
    ['When I went to collect the parcel yesterday, the courier ___ already taken it back to the depot.', 'had', 'has', 'was', 'is', 'Bưu kiện đã được mang về kho trước lúc tôi đến lấy hôm qua.'],
    ['The shelves were already empty when I arrived. The store ___ all the units before I got there.', 'had sold', 'has sold', 'sells', 'is selling', 'Việc bán hết xảy ra trước lúc người nói đến.']
  ],
  'future-simple': [
    ['A: The tracking link is broken. B: I ___ you a new one right now.', 'will send', 'sent', 'had sent', 'have sent', 'Người nói vừa quyết định gửi link mới sau khi nghe báo lỗi.'],
    ['I expect the new system ___ processing time next year.', 'will reduce', 'reduced', 'had reduced', 'was reducing', 'I expect và next year giới thiệu một dự đoán.']
  ]
};
