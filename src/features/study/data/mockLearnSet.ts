import type { LearnCard } from '../utils/learnEngine';

export interface MockLearnSet {
  id: string;
  title: string;
  cards: LearnCard[];
}

export const MOCK_LEARN_SET: MockLearnSet = {
  id: 'demo-office',
  title: 'Giao tiếp công sở',
  cards: [
    {
      id: 'learn-1',
      term: 'postpone',
      definition: 'Trì hoãn',
      ipa: '/poʊstˈpoʊn/',
      partOfSpeech: 'động từ',
      exampleSentence: 'They decided to postpone the meeting until Monday.',
      note: 'Họ đã quyết định hoãn cuộc họp cho đến thứ Hai.',
    },
    {
      id: 'learn-2',
      term: 'agenda',
      definition: 'Chương trình nghị sự',
      ipa: '/əˈdʒendə/',
      partOfSpeech: 'danh từ',
      exampleSentence: 'Please review the agenda before joining the call.',
      note: 'Vui lòng xem trước chương trình nghị sự trước khi tham gia cuộc gọi.',
    },
    {
      id: 'learn-3',
      term: 'delegate',
      definition: 'Ủy quyền, giao việc',
      ipa: '/ˈdelɪɡeɪt/',
      partOfSpeech: 'động từ',
      exampleSentence: 'Good managers know how to delegate tasks effectively.',
      note: 'Người quản lý giỏi biết cách giao việc một cách hiệu quả.',
    },
    {
      id: 'learn-4',
      term: 'deadline',
      definition: 'Hạn chót hoàn thành',
      ipa: '/ˈdedlaɪn/',
      partOfSpeech: 'danh từ',
      exampleSentence: 'We worked late to meet the project deadline.',
      note: 'Chúng tôi làm việc muộn để kịp hạn chót của dự án.',
    },
    {
      id: 'learn-5',
      term: 'collaborate',
      definition: 'Cộng tác, phối hợp',
      ipa: '/kəˈlæbəreɪt/',
      partOfSpeech: 'động từ',
      exampleSentence: 'Our design and engineering teams collaborate closely.',
      note: 'Đội thiết kế và đội kỹ thuật của chúng tôi phối hợp rất chặt chẽ.',
    },
    {
      id: 'learn-6',
      term: 'implement',
      definition: 'Triển khai, thực thi',
      ipa: '/ˈɪmplɪment/',
      partOfSpeech: 'động từ',
      exampleSentence: 'The team will implement the new workflow next week.',
      note: 'Nhóm sẽ triển khai quy trình làm việc mới vào tuần tới.',
    },
  ],
};
