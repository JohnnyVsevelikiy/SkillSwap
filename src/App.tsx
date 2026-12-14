/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftRight,
  Clock,
  MessageSquare,
  UserCheck,
  CheckCircle,
  ShieldCheck,
  Send,
  BookOpen,
  Calendar,
  Code2,
  ExternalLink,
  Search,
  Check,
  Sparkles,
  Copy
} from 'lucide-react';
import { findSmartMatches, transferTimeHour, UserProfile } from './smart_match';
import logoCrestUrl from './assets/images/university_logo_crest_1794471197356.jpg';
import universityBgUrl from './assets/images/university_background_1794471198179.jpg';

// Seed demo users matching Django seed data
interface MockUser extends UserProfile {
  firstName: string;
  lastName: string;
  fullName: string;
  age: number;
  telegram: string;
  bio: string;
  avatarBg: string;
  rating: number;
  completedLessons: number;
  teaches: { skillId: number; name: string; category: string; level: string; description: string; barterWants?: string }[];
  learns: { skillId: number; name: string; category: string; level: string }[];
}

interface MockExchange {
  id: number;
  studentId: number;
  teacherId: number;
  skillName: string;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  message: string;
  meetingLink: string;
  createdAt: string;
  review?: { rating: number; comment: string; createdAt: string };
}

interface MockChatMessage {
  id: number;
  senderId: number;
  receiverId: number;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export default function App() {
  // Current active view
  const [activeTab, setActiveTab] = useState<
    'smart_match' | 'chat' | 'teacher_profile' | 'exchanges' | 'catalog' | 'code_explorer'
  >('smart_match');

  // Currently logged in user (Alice by default)
  const [currentUserId, setCurrentUserId] = useState<number>(1);
  const [selectedTeacherId, setSelectedTeacherId] = useState<number>(2);
  const [activeChatPartnerId, setActiveChatPartnerId] = useState<number>(2);
  const [selectedCodeFile, setSelectedCodeFile] = useState<string>('exchanges/views.py');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Catalog search and filter state
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('Все');

  // Application state with 8 faculty members matching Django database
  const [users, setUsers] = useState<MockUser[]>([
    {
      id: 1,
      username: 'alice',
      firstName: 'Алиса',
      lastName: 'Иванова',
      fullName: 'Алиса Иванова',
      age: 28,
      telegram: '@alice_code',
      bio: 'Senior Python/Django разработчик с опытом 6+ лет. Люблю менторить, объяснять архитектуру MTV, чистый Django ORM, транзакции и асинхронный Python. Хочу подтянуть деловой разговорный английский.',
      avatarBg: 'bg-blue-600',
      timeBalance: 3,
      rating: 5.0,
      completedLessons: 4,
      teachSkillIds: [1],
      learnSkillIds: [2],
      teaches: [
        {
          skillId: 1,
          name: 'Python & Django',
          category: 'IT и программирование',
          level: 'Продвинутый (Senior)',
          description: 'Django ORM, MTV архитектура, чистый код, аутентификация и атомарные транзакции.',
          barterWants: 'Разговорный английский, Разработка на C++'
        }
      ],
      learns: [
        {
          skillId: 2,
          name: 'Разговорный английский',
          category: 'Иностранные языки',
          level: 'Средний (B2)'
        }
      ]
    },
    {
      id: 2,
      username: 'bob',
      firstName: 'Роберт',
      lastName: 'Смит',
      fullName: 'Роберт (Боб) Смит',
      age: 32,
      telegram: '@bob_english',
      bio: 'Сертифицированный преподаватель CELTA (носитель английского языка). Обучаю техническому и разговорному английскому. Мечтаю освоить Python и Django для запуска собственного стартапа!',
      avatarBg: 'bg-sky-600',
      timeBalance: 2,
      rating: 4.9,
      completedLessons: 6,
      teachSkillIds: [2],
      learnSkillIds: [1],
      teaches: [
        {
          skillId: 2,
          name: 'Разговорный английский',
          category: 'Иностранные языки',
          level: 'Продвинутый (C2 / Native)',
          description: 'Практика живой речи, снятие языкового барьера, подготовка к техническим интервью.',
          barterWants: 'Python & Django, Data Science'
        }
      ],
      learns: [
        {
          skillId: 1,
          name: 'Python & Django',
          category: 'IT и программирование',
          level: 'Начинающий (Junior)'
        }
      ]
    },
    {
      id: 3,
      username: 'elena',
      firstName: 'Елена',
      lastName: 'Соколова',
      fullName: 'Елена Соколова',
      age: 26,
      telegram: '@elena_uiux',
      bio: 'Lead Product Designer в EdTech. Эксперт по дизайн-системам в Figma и пользовательским исследованиям. Хочу научиться основам JavaScript и верстке веб-интерфейсов.',
      avatarBg: 'bg-indigo-600',
      timeBalance: 4,
      rating: 4.8,
      completedLessons: 5,
      teachSkillIds: [3],
      learnSkillIds: [4],
      teaches: [
        {
          skillId: 3,
          name: 'Figma & Дизайн интерфейсов',
          category: 'Дизайн и UX',
          level: 'Продвинутый (Lead)',
          description: 'Автолейауты, дизайн-системы, компоненты и кликабельные прототипы.',
          barterWants: 'JavaScript & HTML/CSS, Разговорный английский'
        }
      ],
      learns: [
        {
          skillId: 4,
          name: 'JavaScript & Веб-разработка',
          category: 'IT и программирование',
          level: 'Начинающий'
        }
      ]
    },
    {
      id: 4,
      username: 'dmitry',
      firstName: 'Дмитрий',
      lastName: 'Морозов',
      fullName: 'Дмитрий Морозов',
      age: 29,
      telegram: '@dmitry_datasci',
      bio: 'Data Scientist. Преподаю Python для анализа данных, Pandas, SQL и базовое машинное обучение. Мечтаю научиться играть на акустической гитаре.',
      avatarBg: 'bg-cyan-700',
      timeBalance: 1,
      rating: 5.0,
      completedLessons: 3,
      teachSkillIds: [5],
      learnSkillIds: [6],
      teaches: [
        {
          skillId: 5,
          name: 'Data Science & SQL',
          category: 'IT и программирование',
          level: 'Продвинутый',
          description: 'Анализ данных, SQL запросы, Pandas и машинное обучение.',
          barterWants: 'Акустическая гитара, Фортепиано'
        }
      ],
      learns: [
        {
          skillId: 6,
          name: 'Акустическая гитара',
          category: 'Творчество',
          level: 'Начинающий'
        }
      ]
    },
    {
      id: 5,
      username: 'victor',
      firstName: 'Виктор',
      lastName: 'Петров',
      fullName: 'Виктор Петров',
      age: 34,
      telegram: '@victor_art',
      bio: 'Член Союза Художников, преподаватель академического рисунка и 3D-моделирования в Blender. Ищет навыки веб-дизайна в Figma.',
      avatarBg: 'bg-[#5c0d1e]',
      timeBalance: 3,
      rating: 4.9,
      completedLessons: 8,
      teachSkillIds: [7, 8],
      learnSkillIds: [3],
      teaches: [
        {
          skillId: 7,
          name: 'Академический рисунок и живопись',
          category: 'Творчество',
          level: 'Продвинутый (Мастер)',
          description: 'Постановка руки, светотень, построение перспективы, анатомия и портретная живопись.',
          barterWants: 'Figma & Дизайн интерфейсов, Английский для искусствоведов'
        },
        {
          skillId: 8,
          name: '3D Моделирование в Blender',
          category: 'Дизайн и UX',
          level: 'Средний',
          description: 'Полигональное моделирование, текстурирование, запекание карт и рендеринг в Cycles/Eevee.',
          barterWants: 'Основы Python для скриптов в Blender'
        }
      ],
      learns: [
        {
          skillId: 3,
          name: 'Figma & Дизайн интерфейсов',
          category: 'Дизайн и UX',
          level: 'Начинающий'
        }
      ]
    },
    {
      id: 6,
      username: 'sofia',
      firstName: 'София',
      lastName: 'Ковалева',
      fullName: 'София Ковалева',
      age: 27,
      telegram: '@sofia_math',
      bio: 'Кандидат физико-математических наук. Обучаю высшей математике, теории вероятностей и финансовому анализу.',
      avatarBg: 'bg-[#7a1c30]',
      timeBalance: 5,
      rating: 5.0,
      completedLessons: 12,
      teachSkillIds: [9, 10],
      learnSkillIds: [5],
      teaches: [
        {
          skillId: 9,
          name: 'Высшая математика и Теорвер',
          category: 'Академические Науки',
          level: 'Продвинутый (PhD)',
          description: 'Математический анализ, линейная алгебра, дифференциальные уравнения и теория вероятностей.',
          barterWants: 'Python для анализа данных (Pandas, Matplotlib)'
        },
        {
          skillId: 10,
          name: 'Финансовый анализ и учет',
          category: 'Бизнес и Финансы',
          level: 'Средний',
          description: 'Финансовое моделирование, бюджетирование, расчёт NPV/IRR и управленческий учёт.',
          barterWants: 'Немецкий язык (разговорный)'
        }
      ],
      learns: [
        {
          skillId: 5,
          name: 'Data Science & SQL',
          category: 'IT и программирование',
          level: 'Начинающий'
        }
      ]
    },
    {
      id: 7,
      username: 'mikhail',
      firstName: 'Михаил',
      lastName: 'Воронов',
      fullName: 'Михаил Воронов',
      age: 31,
      telegram: '@mikhail_cpp',
      bio: 'C++ Systems Engineer. Разработка высоконагруженных сервисов, C++20, оптимизация памяти и алгоритмы.',
      avatarBg: 'bg-[#2b050d]',
      timeBalance: 2,
      rating: 4.8,
      completedLessons: 4,
      teachSkillIds: [11, 12],
      learnSkillIds: [1],
      teaches: [
        {
          skillId: 11,
          name: 'Разработка приложений на C++',
          category: 'IT и программирование',
          level: 'Продвинутый (Senior)',
          description: 'Стандарты C++17/20, шаблоны, управление памятью, многопоточность и STL.',
          barterWants: 'Ораторское мастерство, Французский язык'
        },
        {
          skillId: 12,
          name: 'Алгоритмы и структуры данных',
          category: 'IT и программирование',
          level: 'Продвинутый',
          description: 'Графы, динамическое программирование, деревья, оценка сложности O(N).',
          barterWants: 'Python & Django (для быстрых прототипов)'
        }
      ],
      learns: [
        {
          skillId: 1,
          name: 'Python & Django',
          category: 'IT и программирование',
          level: 'Средний'
        }
      ]
    },
    {
      id: 8,
      username: 'anna',
      firstName: 'Анна',
      lastName: 'Лебедева',
      fullName: 'Анна Лебедева',
      age: 25,
      telegram: '@anna_rhetoric',
      bio: 'Преподаватель сценической речи и немецкого языка. Помогаю преодолеть страх публичных выступлений.',
      avatarBg: 'bg-[#b8860b]',
      timeBalance: 4,
      rating: 4.9,
      completedLessons: 7,
      teachSkillIds: [13, 14],
      learnSkillIds: [9],
      teaches: [
        {
          skillId: 13,
          name: 'Ораторское мастерство и риторика',
          category: 'Творчество',
          level: 'Продвинутый',
          description: 'Постановка голоса, дыхание, дикция, структура публичного выступления и работа со страхом.',
          barterWants: 'Высшая математика, Продвинутый Excel'
        },
        {
          skillId: 14,
          name: 'Немецкий язык (B2-C1)',
          category: 'Иностранные языки',
          level: 'Продвинутый',
          description: 'Грамматика немецкого языка, подготовка к экзаменам TestDaF и разговорные клубы.',
          barterWants: 'Дизайн в Figma, Основы Python'
        }
      ],
      learns: [
        {
          skillId: 9,
          name: 'Высшая математика и Теорвер',
          category: 'Академические Науки',
          level: 'Начинающий'
        }
      ]
    }
  ]);

  // Sharp saturated gold star component
  const SharpStar = ({ className = 'w-4 h-4', filled = true }: { className?: string; filled?: boolean }) => (
    <svg
      className={`${className} shrink-0 transition-transform ${
        filled
          ? 'text-[#f59e0b] fill-[#ffb700] drop-shadow-[0_1px_3px_rgba(255,183,0,0.85)]'
          : 'text-[#d6be8c] fill-none'
      }`}
      viewBox="0 0 24 24"
      stroke="#b45309"
      strokeWidth="1.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
    </svg>
  );

  // Exchanges list with positive reviews for EVERY single user
  const [exchanges, setExchanges] = useState<MockExchange[]>([
    {
      id: 101,
      studentId: 2,
      teacherId: 1,
      skillName: 'Python & Django',
      status: 'completed',
      message: 'Привет, Алиса! Помоги разобраться со связями в Django ORM и миграциями.',
      meetingLink: 'https://t.me/alice_code',
      createdAt: '10 ноября 2026',
      review: {
        rating: 5,
        comment: 'Потрясающий преподаватель! Алиса за 1 час разложила по полочкам всё про select_related, prefetch_related и атомарные транзакции. Очень рекомендую!',
        createdAt: '10 ноября 2026'
      }
    },
    {
      id: 102,
      studentId: 3,
      teacherId: 2,
      skillName: 'Разговорный английский',
      status: 'completed',
      message: 'Нужно отрепетировать питч дизайн-проекта на английском.',
      meetingLink: 'https://t.me/bob_english',
      createdAt: '11 ноября 2026',
      review: {
        rating: 5,
        comment: 'Боб — прирожденный преподаватель! Разобрали все идиомы и исправили акцент в презентации. Спасибо Банку Времени!',
        createdAt: '11 ноября 2026'
      }
    },
    {
      id: 103,
      studentId: 4,
      teacherId: 3,
      skillName: 'Figma & Дизайн интерфейсов',
      status: 'completed',
      message: 'Запрос на разбор автолейаутов и построение UI-сетки в Figma.',
      meetingLink: 'https://t.me/elena_uiux',
      createdAt: '11 ноября 2026',
      review: {
        rating: 5,
        comment: 'Елена отлично объясняет дизайн-системы в Figma. Помогла спроектировать удобную UI-сетку и кликабельный прототип за 1 час.',
        createdAt: '11 ноября 2026'
      }
    },
    {
      id: 104,
      studentId: 5,
      teacherId: 4,
      skillName: 'Data Science & SQL',
      status: 'completed',
      message: 'Консультация по написанию сложных оконных SQL функций.',
      meetingLink: 'https://t.me/dmitry_datasci',
      createdAt: '12 ноября 2026',
      review: {
        rating: 5,
        comment: 'Дмитрий — настоящий мастер Data Science и SQL! Быстро научил писать сложные аналитические запросы и визуализировать данные.',
        createdAt: '12 ноября 2026'
      }
    },
    {
      id: 105,
      studentId: 6,
      teacherId: 5,
      skillName: 'Академический рисунок и живопись',
      status: 'completed',
      message: 'Занятие по построению перспектив и портретной живописи.',
      meetingLink: 'https://t.me/victor_art',
      createdAt: '12 ноября 2026',
      review: {
        rating: 5,
        comment: 'Виктор — гениальный художник и замечательный педагог! Поставил руку для рисунка и доступно объяснил теорию светотени.',
        createdAt: '12 ноября 2026'
      }
    },
    {
      id: 106,
      studentId: 7,
      teacherId: 6,
      skillName: 'Высшая математика и Теорвер',
      status: 'completed',
      message: 'Разбор дифференциальных уравнений и теории вероятностей.',
      meetingLink: 'https://t.me/sofia_math',
      createdAt: '12 ноября 2026',
      review: {
        rating: 5,
        comment: 'София потрясающе объясняет дифференциальные уравнения и линейную алгебру. Высочайший научный уровень!',
        createdAt: '12 ноября 2026'
      }
    },
    {
      id: 107,
      studentId: 8,
      teacherId: 7,
      skillName: 'Разработка приложений на C++',
      status: 'completed',
      message: 'Урок по стандарту C++20, шаблонам и оптимизации памяти.',
      meetingLink: 'https://t.me/mikhail_cpp',
      createdAt: '12 ноября 2026',
      review: {
        rating: 5,
        comment: 'Михаил — профи в C++. Помог оптимизировать память и понять концепцию шаблонов C++20.',
        createdAt: '12 ноября 2026'
      }
    },
    {
      id: 108,
      studentId: 1,
      teacherId: 8,
      skillName: 'Ораторское мастерство и риторика',
      status: 'completed',
      message: 'Тренинг по постановке голоса и публичным выступлениям.',
      meetingLink: 'https://t.me/anna_rhetoric',
      createdAt: '12 ноября 2026',
      review: {
        rating: 5,
        comment: 'Анна научила уверенно выступать на публике, ставить дыхание и не бояться каверзных вопросов из зала. Ораторское мастерство на высоте!',
        createdAt: '12 ноября 2026'
      }
    }
  ]);

  // Messages list
  const [messages, setMessages] = useState<MockChatMessage[]>([
    {
      id: 1,
      senderId: 2,
      receiverId: 1,
      text: 'Привет, Алиса! Я увидел, что ты хочешь подтянуть разговорный английский, а я как раз ищу наставника по Python.',
      timestamp: '10:45',
      isRead: true
    },
    {
      id: 2,
      senderId: 1,
      receiverId: 2,
      text: 'Привет, Боб! Это же идеальный взаимный бартер! Давай проведем обмен уроками в четверг?',
      timestamp: '10:48',
      isRead: true
    },
    {
      id: 3,
      senderId: 2,
      receiverId: 1,
      text: 'Отлично! Я подтвердил заявку и прикрепил ссылку на созвон. Жду встречи!',
      timestamp: '10:50',
      isRead: false
    }
  ]);

  // Input state
  const [chatInputText, setChatInputText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingTeacher, setBookingTeacher] = useState<MockUser | null>(null);
  const [bookingSkillId, setBookingSkillId] = useState<number>(1);
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingMeetingLink, setBookingMeetingLink] = useState('');

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewExchangeId, setReviewExchangeId] = useState<number | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');

  // Auto-scroll chat container
  const chatBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab, activeChatPartnerId]);

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];
  const targetTeacher = users.find((u) => u.id === selectedTeacherId) || users[1];
  const activeChatPartner = users.find((u) => u.id === activeChatPartnerId) || users[1];

  // Smart matches calculation for currentUser
  const smartMatches = findSmartMatches(currentUser, users);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Switch active user
  const handleSwitchUser = (newId: number) => {
    setCurrentUserId(newId);
    showToast(`Вы переключились на аккаунт: ${users.find((u) => u.id === newId)?.fullName}`);
  };

  // Send message in chat
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim()) return;

    const newMsg: MockChatMessage = {
      id: Date.now(),
      senderId: currentUser.id,
      receiverId: activeChatPartner.id,
      text: chatInputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };

    setMessages((prev) => [...prev, newMsg]);
    setChatInputText('');
  };

  // Open booking modal
  const handleOpenBooking = (teacher: MockUser) => {
    if (currentUser.id === teacher.id) {
      showToast('Нельзя записаться на урок к самому себе.');
      return;
    }
    if (currentUser.timeBalance < 1) {
      showToast('Недостаточно часов на балансе. Проведите занятие для других, чтобы заработать часы!');
      return;
    }
    setBookingTeacher(teacher);
    setBookingSkillId(teacher.teaches[0]?.skillId || 1);
    setBookingMessage(`Привет, ${teacher.fullName.split(' ')[0]}! Хочу провести занятие по вашему навыку.`);
    setBookingMeetingLink('https://meet.google.com/skillswap-lesson');
    setShowBookingModal(true);
  };

  // Submit booking
  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTeacher) return;

    const chosenSkill = bookingTeacher.teaches.find((s) => s.skillId === bookingSkillId)?.name || 'Навык';

    const newEx: MockExchange = {
      id: Date.now(),
      studentId: currentUser.id,
      teacherId: bookingTeacher.id,
      skillName: chosenSkill,
      status: 'pending',
      message: bookingMessage,
      meetingLink: bookingMeetingLink,
      createdAt: 'Сегодня'
    };

    setExchanges((prev) => [newEx, ...prev]);

    const introMsg: MockChatMessage = {
      id: Date.now() + 1,
      senderId: currentUser.id,
      receiverId: bookingTeacher.id,
      text: `Здравствуйте! Я отправил заявку на урок по навыку «${chosenSkill}». ${bookingMessage}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setMessages((prev) => [...prev, introMsg]);

    setShowBookingModal(false);
    showToast(`Заявка на урок «${chosenSkill}» успешно отправлена преподавателю ${bookingTeacher.fullName}!`);
  };

  // Complete exchange with atomic time balance transfer
  const handleCompleteExchange = (exchangeId: number) => {
    const ex = exchanges.find((e) => e.id === exchangeId);
    if (!ex) return;

    const student = users.find((u) => u.id === ex.studentId);
    const teacher = users.find((u) => u.id === ex.teacherId);

    if (!student || !teacher) return;

    const result = transferTimeHour(student.timeBalance, teacher.timeBalance);

    if (!result.success) {
      showToast(result.error || 'Ошибка списания часов.');
      return;
    }

    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === student.id) return { ...u, timeBalance: result.newStudentBalance };
        if (u.id === teacher.id) return { ...u, timeBalance: result.newTeacherBalance, completedLessons: u.completedLessons + 1 };
        return u;
      })
    );

    setExchanges((prev) =>
      prev.map((e) => (e.id === exchangeId ? { ...e, status: 'completed' } : e))
    );

    showToast(`Сессия успешно завершена! 1 час переведен от ${student.fullName} к ${teacher.fullName}.`);
  };

  // Start lesson from chat
  const handleStartLessonInChat = () => {
    let ex = exchanges.find(
      (e) =>
        (e.studentId === currentUser.id && e.teacherId === activeChatPartner.id) ||
        (e.studentId === activeChatPartner.id && e.teacherId === currentUser.id)
    );

    if (!ex) {
      ex = {
        id: Date.now(),
        studentId: currentUser.id,
        teacherId: activeChatPartner.id,
        skillName: activeChatPartner.teaches[0]?.name || 'Академический навык',
        status: 'accepted',
        message: 'Урок начат по обоюдному соглашению в чате.',
        meetingLink: 'https://meet.google.com/skillswap-lesson',
        createdAt: 'Сегодня'
      };
      setExchanges((prev) => [ex!, ...prev]);
    } else {
      setExchanges((prev) =>
        prev.map((e) => (e.id === ex!.id ? { ...e, status: 'accepted' } : e))
      );
    }

    const sysMsg: MockChatMessage = {
      id: Date.now(),
      senderId: currentUser.id,
      receiverId: activeChatPartner.id,
      text: '🤝 [Система]: Урок начат по обоюдному согласию сторон!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setMessages((prev) => [...prev, sysMsg]);
    showToast('Урок успешно начат по обоюдному согласию сторон!');
  };

  // Complete lesson from chat
  const handleCompleteLessonInChat = () => {
    let ex = exchanges.find(
      (e) =>
        (e.studentId === currentUser.id && e.teacherId === activeChatPartner.id) ||
        (e.studentId === activeChatPartner.id && e.teacherId === currentUser.id)
    );

    if (!ex) {
      ex = {
        id: Date.now(),
        studentId: currentUser.id,
        teacherId: activeChatPartner.id,
        skillName: activeChatPartner.teaches[0]?.name || 'Академический навык',
        status: 'completed',
        message: 'Урок пройден и завершен в чате.',
        meetingLink: 'https://meet.google.com/skillswap-lesson',
        createdAt: 'Сегодня'
      };
      setExchanges((prev) => [ex!, ...prev]);
    }

    if (ex.status !== 'completed') {
      const student = users.find((u) => u.id === ex!.studentId);
      const teacher = users.find((u) => u.id === ex!.teacherId);
      if (student && teacher) {
        const result = transferTimeHour(student.timeBalance, teacher.timeBalance);
        if (result.success) {
          setUsers((prev) =>
            prev.map((u) => {
              if (u.id === student.id) return { ...u, timeBalance: result.newStudentBalance };
              if (u.id === teacher.id) return { ...u, timeBalance: result.newTeacherBalance, completedLessons: u.completedLessons + 1 };
              return u;
            })
          );
        }
      }
    }

    setExchanges((prev) =>
      prev.map((e) => (e.id === ex!.id ? { ...e, status: 'completed' } : e))
    );

    setReviewExchangeId(ex.id);
    setReviewRating(5);
    setReviewComment('');
    setShowReviewModal(true);

    const finishMsg: MockChatMessage = {
      id: Date.now(),
      senderId: currentUser.id,
      receiverId: activeChatPartner.id,
      text: '✅ [Система]: Урок отмечен как пройденный и завершенный. Баланс времени обновлен!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setMessages((prev) => [...prev, finishMsg]);
    showToast('Урок отмечен как пройденный! Вы можете оставить отзыв.');
  };

  // Submit review
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewExchangeId) return;

    setExchanges((prev) =>
      prev.map((ex) => {
        if (ex.id === reviewExchangeId) {
          return {
            ...ex,
            review: {
              rating: reviewRating,
              comment: reviewComment.trim() || 'Оценка выставлена без текстового комментария.',
              createdAt: 'Только что'
            }
          };
        }
        return ex;
      })
    );

    setShowReviewModal(false);
    setReviewComment('');
    showToast('Спасибо за вашу оценку! Рейтинг преподавателя обновлен.');
  };

  // Copy code helper
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopyFeedback('Скопировано в буфер обмена!');
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  // Code files mapping for Code Explorer
  const codeFiles: Record<string, { title: string; lang: string; desc: string; content: string }> = {
    'exchanges/views.py': {
      title: 'exchanges/views.py — Алгоритм Smart Match и Чат',
      lang: 'python',
      desc: 'Содержит алгоритм взаимного подбора Smart Match, обработчики диалогов с HTMX и атомарный перевод часов.',
      content: `from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from django.db import transaction
from django.db.models import Q, Prefetch
from skills.models import Skill, UserSkill
from .models import ExchangeRequest, Review, Message

@login_required
def smart_match_view(request):
    """
    ЗАДАЧА 1: Алгоритм взаимного подбора (Smart Match / Бартер).
    Находит пользователей, где:
    (Они учат тому, что я хочу выучить) И (Они хотят выучить то, чему учу я).
    """
    user = request.user
    my_learn_ids = list(user.user_skills.filter(skill_type='learn').values_list('skill_id', flat=True))
    my_teach_ids = list(user.user_skills.filter(skill_type='teach').values_list('skill_id', flat=True))

    matches_data = []
    if my_learn_ids and my_teach_ids:
        matched_users = User.objects.filter(
            user_skills__skill_type='teach',
            user_skills__skill_id__in=my_learn_ids
        ).filter(
            user_skills__skill_type='learn',
            user_skills__skill_id__in=my_teach_ids
        ).exclude(id=user.id).distinct().prefetch_related(
            Prefetch('user_skills', queryset=UserSkill.objects.select_related('skill', 'skill__category')),
            'teacher_exchanges__review'
        )

        for partner in matched_users:
            all_skills = list(partner.user_skills.all())
            they_teach = [s for s in all_skills if s.skill_type == 'teach' and s.skill_id in my_learn_ids]
            they_learn = [s for s in all_skills if s.skill_type == 'learn' and s.skill_id in my_teach_ids]

            if they_teach and they_learn:
                matches_data.append({
                    'partner': partner,
                    'they_teach': they_teach,
                    'they_learn': they_learn,
                    'avg_rating': partner.get_average_rating(),
                    'synergy_score': len(they_teach) + len(they_learn),
                })

        matches_data.sort(key=lambda x: -x['synergy_score'])

    return render(request, 'exchanges/match.html', {'matches': matches_data})`
    },
    'users/views.py': {
      title: 'users/views.py — Публичный профиль преподавателя',
      lang: 'python',
      desc: 'Публичный просмотр профиля (/user/<int:user_id>/) со списком teach/learn навыков, отзывами, рейтингом и кнопкой записи.',
      content: `from django.shortcuts import render, get_object_or_404
from django.db.models import Avg, Count
from exchanges.models import Review
from users.models import User

def teacher_profile_view(request, user_id):
    """
    ЗАДАЧА 3: Публичный профиль преподавателя (/user/<int:user_id>/).
    Оптимизирован для исключения N+1 через prefetch_related и select_related.
    """
    teacher = get_object_or_404(
        User.objects.prefetch_related('user_skills__skill__category'),
        pk=user_id
    )

    teach_skills = teacher.user_skills.filter(skill_type='teach').select_related('skill', 'skill__category')
    learn_skills = teacher.user_skills.filter(skill_type='learn').select_related('skill', 'skill__category')

    reviews = Review.objects.filter(
        exchange__teacher=teacher,
        exchange__status='completed'
    ).select_related('exchange__student', 'exchange__skill').order_by('-created_at')

    avg_rating = reviews.aggregate(Avg('rating'))['rating__avg']

    can_book = (
        request.user.is_authenticated and
        request.user.id != teacher.id and
        request.user.time_balance >= 1 and
        teach_skills.exists()
    )

    return render(request, 'users/teacher_profile.html', {
        'teacher': teacher,
        'teach_skills': teach_skills,
        'learn_skills': learn_skills,
        'reviews': reviews,
        'avg_rating': round(avg_rating, 1) if avg_rating else None,
        'can_book': can_book,
    })`
    },
    'exchanges/models.py': {
      title: 'exchanges/models.py — ExchangeRequest, Review, Message',
      lang: 'python',
      desc: 'Транзакционный перевод времени select_for_update(), валидация отзывов и модель сообщений внутреннего чата.',
      content: `from django.db import models, transaction
from django.core.exceptions import ValidationError
from django.conf import settings

class ExchangeRequest(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="student_exchanges")
    teacher = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="teacher_exchanges")
    skill = models.ForeignKey('skills.Skill', on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=[('pending', 'Ожидает'), ('accepted', 'Подтвержден'), ('completed', 'Завершен'), ('cancelled', 'Отменен')], default='pending')
    message = models.TextField()
    meeting_link = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):
        if self.student_id == self.teacher_id:
            raise ValidationError("Нельзя отправить заявку на урок самому себе.")
        if self._state.adding and self.student.time_balance < 1:
            raise ValidationError("Недостаточно часов на балансе для бронирования (требуется 1 час).")

    def complete_exchange(self):
        """Атомарный перевод 1 часа с защитой от race condition."""
        if self.status != 'accepted':
            raise ValidationError("Завершить урок можно только после подтверждения.")

        from users.models import User
        with transaction.atomic():
            student = User.objects.select_for_update().get(pk=self.student_id)
            teacher = User.objects.select_for_update().get(pk=self.teacher_id)

            if student.time_balance < 1:
                raise ValidationError("У ученика недостаточно часов на балансе.")

            student.time_balance -= 1
            teacher.time_balance += 1
            student.save(update_fields=['time_balance'])
            teacher.save(update_fields=['time_balance'])

            self.status = 'completed'
            self.save(update_fields=['status'])`
    }
  };

  const LOGO_CREST_PATH = logoCrestUrl;
  const UNIVERSITY_BG_PATH = universityBgUrl;

  const catalogCategories = ['Все', ...Array.from(new Set(users.flatMap((u) => u.teaches.map((t) => t.category))))];

  return (
    <div className="min-h-screen bg-[#fcfbfa] text-[#2b2118] flex flex-col font-['Lora',serif] relative selection:bg-[#7a1c30] selection:text-white">
      {/* Background university campus image overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.035] bg-cover bg-center z-0"
        style={{ backgroundImage: `url(${UNIVERSITY_BG_PATH})` }}
      />

      {/* Toast Alert Banner */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#fffdf7] text-[#520d1b] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border-2 border-[#d4af37] animate-in fade-in slide-in-from-top-4 duration-300 font-['Lora']">
          <CheckCircle className="w-5 h-5 text-[#b8860b] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Official Academic Top Navbar */}
      <header className="bg-gradient-to-r from-[#3b0713] via-[#5c0d1e] to-[#3b0713] text-[#fffdf7] border-b-2 border-[#d4af37] sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Brand & Crest Logo */}
          <div className="flex items-center gap-3.5">
            <img
              src={LOGO_CREST_PATH}
              alt="SkillSwap Academic Crest"
              className="w-12 h-12 rounded-full border-2 border-[#e5c158] shadow-md object-cover bg-[#4a0a18] p-0.5 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-['Cinzel'] font-black text-2xl tracking-wider text-white">
                  SKILL<span className="text-[#e5c158]">SWAP</span>
                </span>
                <span className="bg-[#2d050e] text-[#e5c158] text-[10px] uppercase font-['Cinzel'] tracking-widest px-2.5 py-0.5 rounded border border-[#c59b27]/60">
                  АКАДЕМИЯ • DJANGO 5
                </span>
              </div>
              <p className="text-[11px] text-[#e8d2a0] font-['Cinzel'] tracking-widest uppercase hidden sm:block">
                Университетский Банк Времени &bull; Прямой Бартер Знаний
              </p>
            </div>
          </div>

          {/* Academic Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('smart_match')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Cinzel'] tracking-wider uppercase font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'smart_match'
                  ? 'bg-[#8b1a32] text-[#fffdf7] border border-[#e5c158] shadow-md'
                  : 'text-[#f5e6ca] hover:bg-[#4a0a18] hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#e5c158]" />
              <span>Smart Match</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Cinzel'] tracking-wider uppercase font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'chat'
                  ? 'bg-[#8b1a32] text-[#fffdf7] border border-[#e5c158] shadow-md'
                  : 'text-[#f5e6ca] hover:bg-[#4a0a18] hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-[#e5c158]" />
              <span>Официальный Чат</span>
              {messages.filter((m) => m.receiverId === currentUser.id && !m.isRead).length > 0 && (
                <span className="w-2.5 h-2.5 rounded-full bg-[#e5c158] animate-pulse"></span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('teacher_profile')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Cinzel'] tracking-wider uppercase font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'teacher_profile'
                  ? 'bg-[#8b1a32] text-[#fffdf7] border border-[#e5c158] shadow-md'
                  : 'text-[#f5e6ca] hover:bg-[#4a0a18] hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4 text-[#e5c158]" />
              <span>Кафедра Учителя</span>
            </button>

            <button
              onClick={() => setActiveTab('exchanges')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Cinzel'] tracking-wider uppercase font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'exchanges'
                  ? 'bg-[#8b1a32] text-[#fffdf7] border border-[#e5c158] shadow-md'
                  : 'text-[#f5e6ca] hover:bg-[#4a0a18] hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4 text-[#e5c158]" />
              <span>Реестр Сессий</span>
            </button>

            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Cinzel'] tracking-wider uppercase font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-[#8b1a32] text-[#fffdf7] border border-[#e5c158] shadow-md'
                  : 'text-[#f5e6ca] hover:bg-[#4a0a18] hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#e5c158]" />
              <span>Каталог Курсов</span>
            </button>

            <button
              onClick={() => setActiveTab('code_explorer')}
              className={`px-3.5 py-2 rounded-lg text-xs font-['Cinzel'] tracking-wider uppercase font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'code_explorer'
                  ? 'bg-[#2b050d] text-[#e5c158] border border-[#c59b27]'
                  : 'text-[#f5e6ca] hover:bg-[#4a0a18]'
              }`}
            >
              <Code2 className="w-4 h-4 text-[#e5c158]" />
              <span>Код Django</span>
            </button>
          </nav>

          {/* User selector & Time balance */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-[#2b050d] border-2 border-[#d4af37] text-[#e5c158] px-4 py-1.5 rounded-lg font-['Cinzel'] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-inner">
              <Clock className="w-4 h-4 text-[#e5c158]" />
              <span>{currentUser.timeBalance} Академ. Ч</span>
            </div>

            <div className="flex items-center gap-2 bg-[#2d050e] border border-[#c59b27] rounded-lg px-3 py-1.5 text-xs text-amber-100">
              <span className="text-[#d6be8c] font-['Cinzel'] uppercase hidden lg:inline">Студент:</span>
              <select
                value={currentUserId}
                onChange={(e) => handleSwitchUser(Number(e.target.value))}
                className="bg-transparent font-bold text-[#fffdf7] outline-none cursor-pointer font-['Lora']"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id} className="bg-[#4a0a18] text-white">
                    {u.fullName} (ID: #{u.id})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex-1 w-full relative z-10">
        {/* ========================================================================= */}
        {/* TAB 1: SMART MATCH (ВЗАИМНЫЙ ПОДБОР / ПРЯМОЙ БАРТЕР)                       */}
        {/* ========================================================================= */}
        {activeTab === 'smart_match' && (
          <div className="space-y-8">
            <div className="bg-[#fffdf7] border-2 border-[#d4af37] rounded-2xl p-6 sm:p-10 shadow-xl relative overflow-hidden academic-gold-border">
              <div className="max-w-4xl relative z-10">
                <div className="inline-flex items-center gap-2 bg-[#7a1c30] text-[#fffdf7] border border-[#c59b27] px-4 py-1.5 rounded-md text-xs font-['Cinzel'] font-bold uppercase tracking-wider mb-4 shadow-sm">
                  <Sparkles className="w-4 h-4 text-[#e5c158]" />
                  <span>Университетский Реестр Взаимного Подбора (Smart Match)</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#4a0a18] tracking-tight font-['Cinzel'] leading-tight">
                  Академический Двунаправленный Бартер Знаний
                </h1>
                <p className="text-[#3a2e24] text-base sm:text-lg mt-3 leading-relaxed font-['Lora']">
                  Алгоритм выполняет строгое сопоставление учебных дисциплин: находит кандидатов, которые{' '}
                  <strong className="text-[#7a1c30] font-bold underline decoration-[#d4af37]">преподают требуемый вам курс</strong>, и одновременно{' '}
                  <strong className="text-[#8b1a32] font-bold underline decoration-[#d4af37]">стремятся освоить ваши дисциплины</strong>.
                </p>

                <div className="mt-6 p-4 bg-[#fbf6ea] border-2 border-[#c59b27] rounded-xl flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#4a0a18] font-['Lora']">
                  <div className="font-['Cinzel'] font-bold uppercase tracking-wider text-[#7a1c30] shrink-0 border-r border-[#c59b27] pr-3">
                    Текущий Профиль ({currentUser.fullName}):
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-[#7a1c30] text-white px-3 py-1 rounded font-semibold border border-[#d4af37]">
                      Преподает: {currentUser.teaches.map((t) => t.name).join(', ')}
                    </span>
                    <span className="bg-[#fffdf7] text-[#520d1b] border-2 border-[#c59b27] px-3 py-1 rounded font-semibold">
                      Изучает: {currentUser.learns.map((l) => l.name).join(', ')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {smartMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {smartMatches.map((match) => {
                  const partner = users.find((u) => u.id === match.partnerId)!;
                  const theyTeachSkills = partner.teaches.filter((s) => match.theyTeachMeSkillIds.includes(s.skillId));
                  const theyLearnSkills = partner.learns.filter((s) => match.theyWantFromMeSkillIds.includes(s.skillId));

                  return (
                    <div
                      key={partner.id}
                      className="bg-[#fffdf9] border-2 border-[#e6d7b8] hover:border-[#c59b27] rounded-2xl p-7 shadow-lg transition-all flex flex-col justify-between relative overflow-hidden"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-5 pb-3 border-b border-[#e6d7b8]">
                          <span className="inline-flex items-center gap-2 bg-[#7a1c30] text-[#fffdf7] border border-[#d4af37] px-3.5 py-1 rounded-md text-xs font-['Cinzel'] font-bold">
                            <Check className="w-4 h-4 text-[#e5c158]" />
                            <span>Синерджи-Скор: {match.synergyScore} / 100% Бартер</span>
                          </span>
                          <span className="text-xs font-['Cinzel'] font-bold text-[#8b1a32] uppercase tracking-widest">
                            Реестр #00{partner.id}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-16 h-16 rounded-full bg-[#4a0a18] text-[#e5c158] border-2 border-[#d4af37] flex items-center justify-center font-['Cinzel'] font-black text-2xl shadow-md shrink-0">
                            {partner.username.slice(0, 1).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-['Cinzel'] font-bold text-xl text-[#3b0713]">{partner.fullName}</h3>
                              <span className="bg-[#f5e9ce] text-[#520d1b] text-xs px-2.5 py-0.5 rounded font-mono border border-[#c59b27] font-bold">
                                ID: #{partner.id}
                              </span>
                              <span className="bg-[#7a1c30] text-white text-xs px-2.5 py-0.5 rounded font-['Lora'] font-bold border border-[#d4af37]">
                                Возраст: {partner.age} лет
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-[#5c4a3d] mt-1 font-['Lora'] flex-wrap">
                              <span className="font-semibold">@{partner.username}</span>
                              <span>&bull;</span>
                              <span className="flex items-center text-[#9e7512] font-bold">
                                <SharpStar className="w-4 h-4 mr-0.5" />
                                {partner.rating.toFixed(1)} / 5.0
                              </span>
                              <span>&bull;</span>
                              <span>Уроков: {partner.completedLessons}</span>
                              {partner.telegram && (
                                <a
                                  href={`https://t.me/${partner.telegram.replace('@', '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="bg-[#fcf8ee] text-[#7a1c30] hover:bg-[#f5e9ce] px-2.5 py-0.5 rounded font-mono font-bold text-[11px] border border-[#c59b27] transition-colors"
                                >
                                  Telegram: {partner.telegram}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="bg-[#fcf8ee] border-2 border-[#e6d7b8] rounded-xl p-5 mb-6 space-y-4">
                          <div>
                            <div className="text-xs font-['Cinzel'] font-bold uppercase text-[#7a1c30] tracking-wider flex items-center gap-2 mb-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#7a1c30]"></span>
                              <span>Дисциплины для получения:</span>
                            </div>
                            <div className="space-y-2">
                              {theyTeachSkills.map((s) => (
                                <div key={s.skillId} className="bg-[#fffdf7] border border-[#d6be8c] rounded-lg p-3 text-xs shadow-xs">
                                  <div className="font-bold text-[#3b0713] font-['Cinzel'] text-sm">{s.name}</div>
                                  <div className="text-[#5c4a3d] mt-1 flex items-center gap-2 font-['Lora']">
                                    <span className="bg-[#7a1c30] text-white px-2 py-0.5 rounded font-semibold text-[11px]">
                                      {s.level}
                                    </span>
                                    <span className="truncate">{s.description}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <div className="text-xs font-['Cinzel'] font-bold uppercase text-[#8b1a32] tracking-wider flex items-center gap-2 mb-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#c59b27]"></span>
                              <span>Дисциплины для преподавания:</span>
                            </div>
                            <div className="space-y-2">
                              {theyLearnSkills.map((s) => (
                                <div key={s.skillId} className="bg-[#fffdf7] border border-[#d6be8c] rounded-lg p-3 text-xs shadow-xs">
                                  <div className="font-bold text-[#3b0713] font-['Cinzel'] text-sm">{s.name}</div>
                                  <div className="text-[#5c4a3d] mt-1 font-['Lora']">
                                    Уровень студента: <span className="font-bold text-[#7a1c30]">{s.level}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center gap-3">
                        <button
                          onClick={() => handleOpenBooking(partner)}
                          className="flex-1 bg-[#7a1c30] hover:bg-[#5c0d1e] text-[#fffdf7] font-['Cinzel'] font-bold py-3 px-5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 border border-[#d4af37] shadow-md transition-all uppercase tracking-wider"
                        >
                          <ArrowLeftRight className="w-4 h-4 text-[#e5c158]" />
                          <span>Предложить взаимный обмен</span>
                        </button>

                        <button
                          onClick={() => {
                            setActiveChatPartnerId(partner.id);
                            setActiveTab('chat');
                          }}
                          className="p-3 bg-[#fffdf7] hover:bg-[#f5e9ce] text-[#520d1b] border-2 border-[#c59b27] rounded-xl transition-colors shadow-xs"
                          title="Открыть официальную переписку"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTeacherId(partner.id);
                            setActiveTab('teacher_profile');
                          }}
                          className="p-3 bg-[#fffdf7] hover:bg-[#f5e9ce] text-[#520d1b] border-2 border-[#c59b27] rounded-xl transition-colors shadow-xs"
                          title="Просмотреть публичную кафедру"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-[#fffdf7] border-2 border-[#d4af37] rounded-2xl p-12 text-center shadow-lg">
                <Search className="w-12 h-12 text-[#c59b27] mx-auto mb-3" />
                <h3 className="text-xl font-bold text-[#3b0713] font-['Cinzel']">
                  Нет прямых взаимных совпадений в Реестре
                </h3>
                <p className="text-sm text-[#5c4a3d] max-w-md mx-auto mt-2 font-['Lora']">
                  Переключитесь на другого студента в меню вверху страницы (например, на Алису или Боба), чтобы протестировать академический бартер!
                </p>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ОФИЦИАЛЬНЫЙ АКАДЕМИЧЕСКИЙ ЧАТ                                       */}
        {/* ========================================================================= */}
        {activeTab === 'chat' && (
          <div className="bg-[#fffdf9] border-2 border-[#c59b27] rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row min-h-[620px] academic-gold-border">
            {/* Left sidebar: Dialogs list */}
            <div className="w-full md:w-88 border-r-2 border-[#e6d7b8] bg-[#fcf8ee] flex flex-col">
              <div className="p-5 border-b-2 border-[#e6d7b8] bg-[#f5e9ce] flex items-center justify-between">
                <div>
                  <h3 className="font-['Cinzel'] font-bold text-[#3b0713] text-base uppercase tracking-wider">
                    Реестр Переписки
                  </h3>
                  <p className="text-xs text-[#5c4a3d] font-['Lora']">Академический Чат &bull; HTMX</p>
                </div>
                <span className="bg-[#7a1c30] text-white font-['Cinzel'] font-bold text-xs px-3 py-1 rounded border border-[#d4af37]">
                  ЧАТ
                </span>
              </div>

              <div className="divide-y divide-[#e6d7b8] overflow-y-auto flex-1">
                {users
                  .filter((u) => u.id !== currentUser.id)
                  .map((partner) => {
                    const lastMsg = [...messages]
                      .reverse()
                      .find(
                        (m) =>
                          (m.senderId === currentUser.id && m.receiverId === partner.id) ||
                          (m.senderId === partner.id && m.receiverId === currentUser.id)
                      );
                    const unread = messages.filter(
                      (m) => m.senderId === partner.id && m.receiverId === currentUser.id && !m.isRead
                    ).length;

                    return (
                      <button
                        key={partner.id}
                        onClick={() => {
                          setActiveChatPartnerId(partner.id);
                          setMessages((prev) =>
                            prev.map((m) =>
                              m.senderId === partner.id && m.receiverId === currentUser.id ? { ...m, isRead: true } : m
                            )
                          );
                        }}
                        className={`w-full text-left p-4 flex items-center gap-3.5 transition-colors ${
                          activeChatPartnerId === partner.id ? 'bg-[#f5e9ce] border-l-4 border-[#7a1c30]' : 'hover:bg-[#faf4e6]'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-full bg-[#4a0a18] text-[#e5c158] border border-[#d4af37] flex items-center justify-center font-['Cinzel'] font-bold text-base shrink-0 shadow-xs">
                          {partner.username.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-['Cinzel'] font-bold text-[#3b0713] text-sm truncate">{partner.fullName}</span>
                            {lastMsg && <span className="text-[11px] text-[#8c7462] font-mono">{lastMsg.timestamp}</span>}
                          </div>
                          <div className="text-xs text-[#5c4a3d] truncate mt-1 font-['Lora'] italic">
                            {lastMsg ? lastMsg.text : 'Официальных обращений нет'}
                          </div>
                        </div>
                        {unread > 0 && (
                          <span className="bg-[#7a1c30] text-white font-['Cinzel'] font-bold text-xs px-2.5 py-0.5 rounded-full shrink-0 border border-[#d4af37]">
                            +{unread}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Right side: Active chat */}
            <div className="flex-1 flex flex-col bg-[#fffdf9]">
              {/* Chat Header */}
              <div className="p-5 border-b-2 border-[#e6d7b8] flex flex-wrap items-center justify-between gap-4 bg-[#fcf8ee]">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-[#4a0a18] text-[#e5c158] border-2 border-[#d4af37] flex items-center justify-center font-['Cinzel'] font-bold text-lg shadow-sm">
                    {activeChatPartner.username.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-['Cinzel'] font-bold text-[#3b0713] text-base">
                      Официальная переписка: {activeChatPartner.fullName}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-[#5c4a3d] font-['Lora']">
                      <span>@{activeChatPartner.username}</span>
                      <span>&bull;</span>
                      <span className="text-[#7a1c30] font-bold flex items-center gap-1 font-['Cinzel']">
                        <span className="w-2 h-2 rounded-full bg-[#7a1c30]"></span>
                        Заверено в Университете
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex flex-col">
                    <button
                      onClick={handleStartLessonInChat}
                      className="bg-[#7a1c30] hover:bg-[#5c0d1e] text-[#fffdf7] text-xs font-['Cinzel'] font-bold px-4 py-2 rounded-xl border border-[#d4af37] shadow-sm flex items-center gap-1.5 uppercase transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#e5c158]" />
                      <span>Начать урок</span>
                    </button>
                    <span className="text-[10px] text-[#8c7462] font-['Lora'] italic mt-0.5">
                      урок начнется после соглашения двух сторон
                    </span>
                  </div>

                  <button
                    onClick={handleCompleteLessonInChat}
                    className="bg-[#fffdf7] hover:bg-[#f5e9ce] text-[#7a1c30] border-2 border-[#c59b27] text-xs font-['Cinzel'] font-bold px-4 py-2 rounded-xl shadow-sm flex items-center gap-1.5 uppercase transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-[#b8860b]" />
                    <span>Урок пройден / Завершить</span>
                  </button>
                </div>

                <button
                  onClick={() => {
                    setSelectedTeacherId(activeChatPartner.id);
                    setActiveTab('teacher_profile');
                  }}
                  className="text-xs bg-[#fffdf7] hover:bg-[#f5e9ce] text-[#520d1b] border-2 border-[#c59b27] px-4 py-2 rounded-lg font-['Cinzel'] font-bold uppercase transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <UserCheck className="w-4 h-4 text-[#7a1c30]" />
                  <span>Кафедра</span>
                </button>
              </div>

              {/* Chat Messages Container */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#faf6ed]">
                <div className="text-center my-3">
                  <span className="bg-[#fffdf7] border-2 border-[#c59b27] text-[#520d1b] text-xs px-4 py-1.5 rounded-full font-['Cinzel'] font-bold uppercase tracking-wider shadow-xs">
                    Защищенный Академический Реестр Обращений
                  </span>
                </div>

                {messages
                  .filter(
                    (m) =>
                      (m.senderId === currentUser.id && m.receiverId === activeChatPartner.id) ||
                      (m.senderId === activeChatPartner.id && m.receiverId === currentUser.id)
                  )
                  .map((msg) => {
                    const isMe = msg.senderId === currentUser.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[80%] rounded-xl p-4 shadow-md text-xs sm:text-sm font-['Lora'] ${
                            isMe
                              ? 'bg-[#7a1c30] text-[#fffdf7] border border-[#d4af37]'
                              : 'bg-[#fffdf7] text-[#2b2118] border-2 border-[#e6d7b8]'
                          }`}
                        >
                          <div className={`text-[11px] font-['Cinzel'] font-bold mb-1.5 uppercase tracking-wider ${isMe ? 'text-[#e5c158]' : 'text-[#7a1c30]'}`}>
                            {isMe ? 'Сообщение от студента' : `Обращение от ${activeChatPartner.fullName.split(' ')[0]}`} &bull; {msg.timestamp}
                          </div>
                          <div className="leading-relaxed whitespace-pre-wrap">{msg.text}</div>
                        </div>
                      </div>
                    );
                  })}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input form */}
              <div className="p-4 border-t-2 border-[#e6d7b8] bg-[#fcf8ee]">
                <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    placeholder={`Составить официальное обращение к ${activeChatPartner.fullName.split(' ')[0]}...`}
                    className="flex-1 bg-[#fffdf7] border-2 border-[#c59b27] rounded-xl px-4 py-3 text-sm text-[#2b2118] outline-none focus:border-[#7a1c30] font-['Lora'] transition-all shadow-inner"
                  />
                  <button
                    type="submit"
                    className="bg-[#7a1c30] hover:bg-[#5c0d1e] text-[#fffdf7] font-['Cinzel'] font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 border border-[#d4af37] shadow-md transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4 text-[#e5c158]" />
                    <span>Отправить сообщение</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: ПУБЛИЧНЫЙ ПРОФИЛЬ ПРЕПОДАВАТЕЛЯ (/user/<int:user_id>/)             */}
        {/* ========================================================================= */}
        {activeTab === 'teacher_profile' && (
          <div className="space-y-8">
            <div className="bg-[#fffdf7] border-2 border-[#e6d7b8] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-['Cinzel']">
              <span className="font-bold text-[#7a1c30] uppercase tracking-wider">Просмотр публичной кафедры преподавателя:</span>
              <div className="flex items-center gap-2 flex-wrap">
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedTeacherId(u.id)}
                    className={`px-3.5 py-1.5 rounded-lg font-bold transition-all uppercase ${
                      selectedTeacherId === u.id
                        ? 'bg-[#7a1c30] text-white border border-[#d4af37]'
                        : 'bg-[#f5e9ce] text-[#520d1b] hover:bg-[#e6d7b8]'
                    }`}
                  >
                    {u.fullName}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Teacher Card */}
              <div className="bg-[#fffdf9] border-2 border-[#c59b27] rounded-2xl p-7 shadow-xl flex flex-col items-center text-center academic-gold-border">
                <div className="w-32 h-32 rounded-full bg-[#4a0a18] text-[#e5c158] border-4 border-[#d4af37] flex items-center justify-center font-['Cinzel'] font-black text-5xl shadow-lg mb-4">
                  {targetTeacher.username.slice(0, 1).toUpperCase()}
                </div>

                <h2 className="text-2xl font-bold text-[#3b0713] font-['Cinzel']">{targetTeacher.fullName}</h2>
                <div className="flex items-center gap-2 mt-2 flex-wrap justify-center text-xs">
                  <span className="bg-[#f5e9ce] text-[#520d1b] px-2.5 py-0.5 rounded font-mono font-bold border border-[#c59b27]">ID: #{targetTeacher.id}</span>
                  <span className="text-[#5c4a3d]">@{targetTeacher.username}</span>
                  <span className="bg-[#7a1c30] text-white px-2.5 py-0.5 rounded font-['Lora'] font-bold border border-[#d4af37]">
                    Возраст: {targetTeacher.age} лет
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <div className="flex items-center text-[#3b0713] font-extrabold text-xl font-['Cinzel']">
                    <SharpStar className="w-6 h-6 mr-1.5" />
                    <span>{targetTeacher.rating.toFixed(1)}</span>
                    <span className="text-xs text-[#8c7462] font-normal ml-1">/ 5.0</span>
                  </div>
                  <span className="bg-[#fcf8ee] text-[#520d1b] border-2 border-[#c59b27] text-xs px-3 py-1 rounded-md font-['Cinzel'] font-bold shadow-xs">
                    {exchanges.filter((e) => e.teacherId === targetTeacher.id && e.review).length} отзывов
                  </span>
                </div>

                <div className="w-full grid grid-cols-2 gap-2 my-6 py-5 border-y-2 border-[#e6d7b8] text-center">
                  <div className="border-r-2 border-[#e6d7b8]">
                    <div className="text-3xl font-black text-[#7a1c30] font-['Cinzel']">{targetTeacher.completedLessons}</div>
                    <div className="text-xs text-[#5c4a3d] mt-1 font-['Lora'] font-semibold">Лекций проведено</div>
                  </div>
                  <div>
                    <div className="text-3xl font-black text-[#9e7512] font-['Cinzel']">{targetTeacher.timeBalance} ч</div>
                    <div className="text-xs text-[#5c4a3d] mt-1 font-['Lora'] font-semibold">Банк Времени</div>
                  </div>
                </div>

                {targetTeacher.telegram && (
                  <div className="w-full bg-[#fcf8ee] border-2 border-[#c59b27] rounded-xl p-4 text-left text-xs mb-5 shadow-xs">
                    <div className="text-[#7a1c30] font-['Cinzel'] font-bold uppercase tracking-wider mb-1">
                      Связаться через Telegram:
                    </div>
                    <a
                      href={`https://t.me/${targetTeacher.telegram.replace('@', '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full bg-[#7a1c30] hover:bg-[#5c0d1e] text-white font-['Cinzel'] font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 border border-[#d4af37] shadow-sm uppercase tracking-wider transition-colors mt-2"
                    >
                      <Send className="w-4 h-4 text-[#e5c158]" />
                      <span>Написать {targetTeacher.telegram}</span>
                    </a>
                  </div>
                )}

                <div className="w-full space-y-2.5">
                  {currentUser.id === targetTeacher.id ? (
                    <div className="bg-[#f5e9ce] text-[#520d1b] text-xs py-3 px-4 rounded-xl font-['Cinzel'] font-bold border border-[#c59b27]">
                      Ваш профессорский профиль
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => handleOpenBooking(targetTeacher)}
                        disabled={currentUser.timeBalance < 1}
                        className="w-full bg-[#7a1c30] hover:bg-[#5c0d1e] disabled:opacity-50 text-[#fffdf7] font-['Cinzel'] font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider border border-[#d4af37] shadow-md transition-colors"
                      >
                        Записаться на урок (1 час)
                      </button>
                      <button
                        onClick={() => {
                          setActiveChatPartnerId(targetTeacher.id);
                          setActiveTab('chat');
                        }}
                        className="w-full bg-[#fffdf7] hover:bg-[#f5e9ce] text-[#520d1b] border-2 border-[#c59b27] font-['Cinzel'] font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-colors"
                      >
                        Открыть официальный чат
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Right Column: Bio, Skills & Reviews */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#fffdf9] border-2 border-[#e6d7b8] rounded-2xl p-6 shadow-md">
                  <h3 className="font-['Cinzel'] font-bold text-lg text-[#3b0713] mb-2">Академическая биография</h3>
                  <p className="text-sm text-[#3a2e24] leading-relaxed font-['Lora']">{targetTeacher.bio}</p>
                </div>

                <div className="bg-[#fffdf9] border-2 border-[#e6d7b8] rounded-2xl p-6 shadow-md space-y-4">
                  <h3 className="font-['Cinzel'] font-bold text-lg text-[#3b0713]">Преподаваемые дисциплины</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {targetTeacher.teaches.map((skill) => (
                      <div key={skill.skillId} className="bg-[#fcf8ee] border-2 border-[#d4af37] rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-['Cinzel'] font-bold text-sm text-[#3b0713]">{skill.name}</span>
                          <span className="bg-[#7a1c30] text-white text-[10px] px-2 py-0.5 rounded font-bold">{skill.level}</span>
                        </div>
                        <p className="text-xs text-[#5c4a3d] font-['Lora']">{skill.description}</p>
                        {skill.barterWants && (
                          <div className="text-xs bg-[#fffdf7] border border-[#c59b27] rounded-lg p-2.5 text-[#520d1b]">
                            <span className="font-bold font-['Cinzel'] text-[11px] uppercase block text-[#7a1c30]">
                              Готов обменять на:
                            </span>
                            {skill.barterWants}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-[#fffdf9] border-2 border-[#e6d7b8] rounded-2xl p-6 shadow-md space-y-4">
                  <h3 className="font-['Cinzel'] font-bold text-lg text-[#3b0713]">Заверенные отзывы студентов</h3>
                  <div className="space-y-3">
                    {exchanges
                      .filter((e) => e.teacherId === targetTeacher.id && e.review)
                      .map((ex) => {
                        const student = users.find((u) => u.id === ex.studentId);
                        return (
                          <div key={ex.id} className="bg-[#fcf8ee] border border-[#d6be8c] rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="font-['Cinzel'] font-bold text-sm text-[#3b0713]">
                                {student?.fullName} &bull; <span className="text-[#7a1c30]">{ex.skillName}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <SharpStar key={star} className="w-4 h-4" filled={star <= (ex.review?.rating || 5)} />
                                ))}
                              </div>
                            </div>
                            <p className="text-xs text-[#3a2e24] font-['Lora'] italic">«{ex.review?.comment}»</p>
                            <div className="text-[11px] text-[#8c7462]">{ex.review?.createdAt}</div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: РЕЕСТР СЕССИЙ (ЗАЯВКИ НА ОБМЕН)                                   */}
        {/* ========================================================================= */}
        {activeTab === 'exchanges' && (
          <div className="space-y-6">
            <div className="bg-[#fffdf7] border-2 border-[#d4af37] rounded-2xl p-6 shadow-md">
              <h2 className="text-2xl font-bold text-[#3b0713] font-['Cinzel']">Реестр учебных сессий и транзакций</h2>
              <p className="text-sm text-[#5c4a3d] mt-1 font-['Lora']">
                Атомарный учёт академических часов по принципу «1 час преподавания = 1 час обучения».
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {exchanges.map((ex) => {
                const student = users.find((u) => u.id === ex.studentId);
                const teacher = users.find((u) => u.id === ex.teacherId);
                return (
                  <div key={ex.id} className="bg-[#fffdf9] border-2 border-[#e6d7b8] rounded-xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-['Cinzel'] font-bold text-base text-[#3b0713]">{ex.skillName}</span>
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded font-['Cinzel'] font-bold uppercase ${
                            ex.status === 'completed'
                              ? 'bg-[#f5e9ce] text-[#520d1b] border border-[#c59b27]'
                              : 'bg-[#7a1c30] text-white border border-[#d4af37]'
                          }`}
                        >
                          {ex.status === 'completed' ? 'Завершено' : ex.status === 'accepted' ? 'Подтверждено' : 'Ожидает'}
                        </span>
                      </div>
                      <div className="text-xs text-[#5c4a3d] font-['Lora']">
                        Преподаватель: <strong>{teacher?.fullName}</strong> &bull; Студент: <strong>{student?.fullName}</strong> &bull; {ex.createdAt}
                      </div>
                      <p className="text-xs text-[#3a2e24] italic">«{ex.message}»</p>
                      {ex.review && (
                        <div className="flex items-center gap-2 pt-1 text-xs text-[#7a1c30]">
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <SharpStar key={s} className="w-3.5 h-3.5" filled={s <= ex.review!.rating} />
                            ))}
                          </div>
                          <span className="font-['Lora']">«{ex.review.comment}»</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {ex.status !== 'completed' && (
                        <button
                          onClick={() => handleCompleteExchange(ex.id)}
                          className="bg-[#7a1c30] hover:bg-[#5c0d1e] text-white text-xs font-['Cinzel'] font-bold px-4 py-2 rounded-lg border border-[#d4af37] uppercase"
                        >
                          Завершить (1 час)
                        </button>
                      )}
                      {ex.status === 'completed' && !ex.review && (
                        <button
                          onClick={() => {
                            setReviewExchangeId(ex.id);
                            setReviewRating(5);
                            setReviewComment('');
                            setShowReviewModal(true);
                          }}
                          className="bg-[#fffdf7] hover:bg-[#f5e9ce] text-[#7a1c30] border-2 border-[#c59b27] text-xs font-['Cinzel'] font-bold px-4 py-2 rounded-lg uppercase"
                        >
                          Оценить урок
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: КАТАЛОГ КУРСОВ                                                     */}
        {/* ========================================================================= */}
        {activeTab === 'catalog' && (
          <div className="space-y-6">
            <div className="bg-[#fffdf7] border-2 border-[#d4af37] rounded-2xl p-6 shadow-md space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#3b0713] font-['Cinzel']">Каталог академических компетенций</h2>
                  <p className="text-sm text-[#5c4a3d] font-['Lora']">
                    Выберите преподавателя и условия прямого бартера или обучения за часы Банка Времени.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#8c7462] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catalogSearchQuery}
                      onChange={(e) => setCatalogSearchQuery(e.target.value)}
                      placeholder="Поиск навыка или учителя..."
                      className="pl-9 pr-4 py-2 bg-white border-2 border-[#c59b27] rounded-xl text-xs outline-none"
                    />
                  </div>
                  <select
                    value={catalogCategoryFilter}
                    onChange={(e) => setCatalogCategoryFilter(e.target.value)}
                    className="px-3 py-2 bg-white border-2 border-[#c59b27] rounded-xl text-xs font-['Cinzel'] font-bold text-[#3b0713] outline-none"
                  >
                    {catalogCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.flatMap((teacher) =>
                teacher.teaches
                  .filter((skill) => {
                    const matchesCategory = catalogCategoryFilter === 'Все' || skill.category === catalogCategoryFilter;
                    const q = catalogSearchQuery.trim().toLowerCase();
                    const matchesQuery =
                      !q ||
                      skill.name.toLowerCase().includes(q) ||
                      teacher.fullName.toLowerCase().includes(q) ||
                      skill.description.toLowerCase().includes(q);
                    return matchesCategory && matchesQuery;
                  })
                  .map((skill) => (
                    <div
                      key={`${teacher.id}-${skill.skillId}`}
                      className="bg-[#fffdf9] border-2 border-[#e6d7b8] hover:border-[#c59b27] rounded-2xl p-6 shadow-md flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="bg-[#f5e9ce] text-[#520d1b] px-2.5 py-0.5 rounded font-['Cinzel'] font-bold border border-[#c59b27]">
                            {skill.category}
                          </span>
                          <span className="flex items-center text-[#9e7512] font-bold">
                            <SharpStar className="w-4 h-4 mr-0.5" />
                            {teacher.rating.toFixed(1)}
                          </span>
                        </div>

                        <h3 className="font-['Cinzel'] font-bold text-lg text-[#3b0713]">{skill.name}</h3>
                        <p className="text-xs text-[#3a2e24] font-['Lora']">{skill.description}</p>

                        {skill.barterWants && (
                          <div className="bg-[#fcf8ee] border border-[#d4af37] rounded-lg p-3 text-xs">
                            <span className="font-['Cinzel'] font-bold text-[10px] uppercase text-[#7a1c30] block">
                              Готов обменять на:
                            </span>
                            <span className="text-[#3b0713] font-medium">{skill.barterWants}</span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#e6d7b8] space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <button
                            onClick={() => {
                              setSelectedTeacherId(teacher.id);
                              setActiveTab('teacher_profile');
                            }}
                            className="font-['Cinzel'] font-bold text-[#7a1c30] hover:underline"
                          >
                            {teacher.fullName}
                          </button>
                          <a
                            href={`https://t.me/${teacher.telegram.replace('@', '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-[11px] text-[#520d1b] hover:underline"
                          >
                            {teacher.telegram}
                          </a>
                        </div>

                        <button
                          onClick={() => handleOpenBooking(teacher)}
                          className="w-full bg-[#7a1c30] hover:bg-[#5c0d1e] text-white font-['Cinzel'] font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider border border-[#d4af37]"
                        >
                          Записаться (1 час)
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: ПРОСМОТР КОДА DJANGO                                               */}
        {/* ========================================================================= */}
        {activeTab === 'code_explorer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-3">
              {Object.entries(codeFiles).map(([path, file]) => (
                <button
                  key={path}
                  onClick={() => setSelectedCodeFile(path)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    selectedCodeFile === path
                      ? 'bg-[#7a1c30] text-white border-[#d4af37]'
                      : 'bg-[#fffdf9] text-[#3b0713] border-[#e6d7b8] hover:border-[#c59b27]'
                  }`}
                >
                  <div className="font-mono font-bold text-xs">{path}</div>
                  <div className={`text-xs mt-1 font-['Lora'] ${selectedCodeFile === path ? 'text-amber-100' : 'text-[#5c4a3d]'}`}>
                    {file.desc}
                  </div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-8 bg-[#2b050d] border-2 border-[#d4af37] rounded-2xl overflow-hidden flex flex-col shadow-xl">
              <div className="px-5 py-3 bg-[#3b0713] border-b border-[#c59b27] flex items-center justify-between">
                <span className="font-['Cinzel'] font-bold text-xs text-[#e5c158]">
                  {codeFiles[selectedCodeFile].title}
                </span>
                <button
                  onClick={() => handleCopyCode(codeFiles[selectedCodeFile].content)}
                  className="flex items-center gap-1.5 bg-[#4a0a18] hover:bg-[#5c0d1e] text-[#fffdf7] text-xs px-3.5 py-1.5 rounded-lg font-medium border border-[#c59b27] transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-[#e5c158]" />
                  <span>{copyFeedback || 'Копировать'}</span>
                </button>
              </div>

              <pre className="p-6 text-xs font-mono overflow-x-auto text-amber-100/90 leading-relaxed flex-1">
                <code>{codeFiles[selectedCodeFile].content}</code>
              </pre>
            </div>
          </div>
        )}
      </main>

      {/* Booking Modal */}
      {showBookingModal && bookingTeacher && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#fffdf7] rounded-2xl max-w-lg w-full p-8 shadow-2xl border-2 border-[#d4af37] academic-gold-border">
            <h3 className="text-xl font-bold text-[#3b0713] font-['Cinzel'] mb-2">
              Запись на занятие к {bookingTeacher.fullName}
            </h3>
            <p className="text-xs text-[#5c4a3d] mb-5 font-['Lora']">
              Списание 1 академического часа произойдет только после завершения урока.
            </p>

            <form onSubmit={handleSubmitBooking} className="space-y-4 text-xs font-['Lora']">
              <div>
                <label className="block font-bold font-['Cinzel'] text-[#7a1c30] mb-1">Изучаемая дисциплина:</label>
                <select
                  value={bookingSkillId}
                  onChange={(e) => setBookingSkillId(Number(e.target.value))}
                  className="w-full bg-[#fffdf7] border-2 border-[#c59b27] rounded-xl p-3 outline-none font-semibold text-[#2b2118]"
                >
                  {bookingTeacher.teaches.map((s) => (
                    <option key={s.skillId} value={s.skillId} className="bg-[#fffdf7]">
                      {s.name} ({s.level})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold font-['Cinzel'] text-[#7a1c30] mb-1">Официальное обращение:</label>
                <textarea
                  value={bookingMessage}
                  onChange={(e) => setBookingMessage(e.target.value)}
                  rows={3}
                  required
                  className="w-full bg-[#fffdf7] border-2 border-[#c59b27] rounded-xl p-3 outline-none text-[#2b2118] resize-none"
                  placeholder="Опишите ваши цели и удобное время для занятия..."
                />
              </div>

              <div>
                <label className="block font-bold font-['Cinzel'] text-[#7a1c30] mb-1">Ссылка на звонок (Google Meet / Zoom):</label>
                <input
                  type="url"
                  value={bookingMeetingLink}
                  onChange={(e) => setBookingMeetingLink(e.target.value)}
                  className="w-full bg-[#fffdf7] border-2 border-[#c59b27] rounded-xl p-3 outline-none text-[#2b2118]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 font-['Cinzel']">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-5 py-2.5 rounded-xl border-2 border-[#e6d7b8] text-[#520d1b] font-bold uppercase hover:bg-[#f5e9ce]"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#7a1c30] hover:bg-[#5c0d1e] text-white font-bold uppercase tracking-wider border border-[#d4af37] shadow-md"
                >
                  Отправить заявку
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#fffdf7] rounded-2xl max-w-md w-full p-8 shadow-2xl border-2 border-[#d4af37] academic-gold-border">
            <h3 className="text-xl font-bold text-[#3b0713] font-['Cinzel'] mb-2">Написать рекомендацию</h3>
            <p className="text-xs text-[#5c4a3d] mb-5 font-['Lora']">
              Оцените качество и научную пользу проведенного занятия.
            </p>

            <form onSubmit={handleSubmitReview} className="space-y-4 text-xs font-['Lora']">
              <div>
                <label className="block font-bold font-['Cinzel'] text-[#7a1c30] mb-1">Оценка:</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-125 transition-transform"
                    >
                      <SharpStar className="w-7 h-7" filled={star <= reviewRating} />
                    </button>
                  ))}
                  <span className="font-bold text-[#3b0713] ml-2 font-['Cinzel']">{reviewRating} из 5 баллов</span>
                </div>
              </div>

              <div>
                <label className="block font-bold font-['Cinzel'] text-[#7a1c30] mb-1">Текст отзыва (по желанию):</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                  className="w-full bg-[#fffdf7] border-2 border-[#c59b27] rounded-xl p-3 outline-none text-[#2b2118] resize-none"
                  placeholder="Что вам больше всего понравилось в лекции? (необязательно)"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 font-['Cinzel']">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="px-5 py-2.5 rounded-xl border-2 border-[#e6d7b8] text-[#520d1b] font-bold uppercase hover:bg-[#f5e9ce]"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#7a1c30] hover:bg-[#5c0d1e] text-white font-bold uppercase tracking-wider border border-[#d4af37] shadow-md"
                >
                  Опубликовать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Academic Footer */}
      <footer className="bg-[#3b0713] border-t-2 border-[#d4af37] py-8 text-xs text-[#e8d2a0] font-['Cinzel'] relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <img src={LOGO_CREST_PATH} alt="Emblem" className="w-7 h-7 rounded-full border border-[#d4af37]" />
            <span><strong>SKILLSWAP ACADEMIA</strong> &copy; 2026. Все права защищены.</span>
          </div>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <span className="flex items-center gap-1.5 text-[#e5c158] font-bold">
              <ShieldCheck className="w-4 h-4" />
              Реестр @transaction.atomic
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5 text-[#e5c158] font-bold">
              <CheckCircle className="w-4 h-4" />
              Заверенные отзывы
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
