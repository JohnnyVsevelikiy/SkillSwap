import React, { useEffect, useState } from 'react';
import { Download, FileText, CheckCircle2, Eye } from 'lucide-react';
import { CourseworkMeta } from '../types/travel';
import {
  renderAlgorithmFlowchartPng,
  renderBookingUiScreenshotPng,
  renderComponentDiagramPng,
  renderDatabaseSchemaPng,
  renderMainUiScreenshotPng
} from '../services/diagramRenderer';

interface CourseworkPanelProps {
  meta: CourseworkMeta;
  onChangeMeta: (updated: CourseworkMeta) => void;
  onDownloadDocx: () => void;
  isGenerating: boolean;
}

export const CourseworkPanel: React.FC<CourseworkPanelProps> = ({
  meta,
  onChangeMeta,
  onDownloadDocx,
  isGenerating
}) => {
  const [previews, setPreviews] = useState<{ title: string; url: string }[]>([]);
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);

  useEffect(() => {
    const imgs = [
      { title: 'Рисунок 1 — Логическая схема БД (6 таблиц, PK/FK)', url: renderDatabaseSchemaPng().dataUrl },
      { title: 'Рисунок 2 — Схема компонентов приложения', url: renderComponentDiagramPng().dataUrl },
      { title: 'Рисунок 3 — Алгоритм оформления (ГОСТ 19.701-90)', url: renderAlgorithmFlowchartPng().dataUrl },
      { title: 'Рисунок 4 — Главная страница сайта (поезда и валюты)', url: renderMainUiScreenshotPng().dataUrl },
      { title: 'Рисунок 5 — Журнал оформленных путёвок', url: renderBookingUiScreenshotPng().dataUrl }
    ];
    setPreviews(imgs);
  }, []);

  const updateField = (field: keyof CourseworkMeta, value: string) => {
    onChangeMeta({ ...meta, [field]: value });
  };

  return (
    <div className="space-y-10">
      {/* Hero section: Download CTA + GOST Specifications */}
      <section className="bg-white border border-slate-200 rounded-xl p-8 md:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Пояснительная записка · Методические указания ВКЭиК 2026 · ГОСТ 7.32
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight max-w-2xl">
              Курсовая работа: Информационная система бюро путешествий
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Сформирован полный документ Microsoft Word (.docx) с автоматическими стилями, титульным листом, индивидуальным заданием, оглавлением, схемами БД, блок-схемой по ГОСТ 19.701-90, листингами кода, снимками интерфейса и таблицами тестирования.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onDownloadDocx}
                disabled={isGenerating}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {isGenerating
                    ? 'Формирование документа...'
                    : 'Скачать курсовую работу (.DOCX)'}
                </span>
              </button>
              <span className="text-xs text-slate-500">
                Формат А4 · Times New Roman 14 пт · Готово к печати
              </span>
            </div>
          </div>

          {/* Exact GOST parameters enforced */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FileText className="w-4 h-4 text-slate-700" />
              <span>Соблюдённые параметры оформления</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Формат листа <strong>А4</strong> (210 × 297 мм), односторонняя печать</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Поля страницы: <strong>левое — 2,5 см, нижнее — 2,5 см, верхнее — 2,0 см, правое — 2,0 см</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Шрифт: <strong>Times New Roman, 14 пт</strong>, цвет чёрный</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Интервал и отступ: <strong>одинарный межстрочный интервал</strong>, абзацный отступ <strong>1,25 см</strong>, выравнивание <strong>по ширине</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Нумерация страниц: на титульном листе <strong>не печатается</strong>, со 2-й страницы по порядку</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Таблицы (8 шт.) с повторением шапки и заголовком сверху; рисунки (5 шт.) с подписью снизу; автонумерация разделов и оглавление Word</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Customizable Title Page Form */}
      <section className="bg-white border border-slate-200 rounded-xl p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-1">
          Данные для титульного листа и задания
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          При необходимости заполните свои данные перед скачиванием — они автоматически подставятся в документ Word.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Учебное заведение
            </label>
            <input
              type="text"
              value={meta.collegeName}
              onChange={(e) => updateField('collegeName', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Дисциплина
            </label>
            <input
              type="text"
              value={meta.discipline}
              onChange={(e) => updateField('discipline', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Тема курсовой работы
            </label>
            <input
              type="text"
              value={meta.topic}
              onChange={(e) => updateField('topic', e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ФИО студента
            </label>
            <input
              type="text"
              value={meta.studentName}
              onChange={(e) => updateField('studentName', e.target.value)}
              placeholder="Иванов Иван Иванович"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Учебная группа
            </label>
            <input
              type="text"
              value={meta.groupName}
              onChange={(e) => updateField('groupName', e.target.value)}
              placeholder="ПО-31"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Руководитель
            </label>
            <input
              type="text"
              value={meta.supervisorName}
              onChange={(e) => updateField('supervisorName', e.target.value)}
              placeholder="Соколова Е. В."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>
      </section>

      {/* Embedded Diagrams & Structure Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Структура документа Word</h3>
          <div className="space-y-2 text-sm text-slate-700 divide-y divide-slate-100">
            <div className="py-1.5 font-medium">Титульный лист (Приложение А, без номера стр.)</div>
            <div className="py-1.5 font-medium">Индивидуальное задание (Приложение Б)</div>
            <div className="py-1.5 font-medium">СОДЕРЖАНИЕ (автоматическое поле Word)</div>
            <div className="py-1.5 font-medium">ВВЕДЕНИЕ (цель, задачи, границы проекта)</div>
            <div className="py-1.5">
              <div className="font-semibold text-slate-900">1 АНАЛИЗ ПРЕДМЕТНОЙ ОБЛАСТИ</div>
              <div className="text-xs text-slate-500 pl-3 mt-1">
                1.1 Пользователи, объекты учёта (страны, отели, ж/д туры, валюты) · 1.2 Функциональные требования (Таблица 1)
              </div>
            </div>
            <div className="py-1.5">
              <div className="font-semibold text-slate-900">2 ПРОЕКТИРОВАНИЕ СИСТЕМЫ</div>
              <div className="text-xs text-slate-500 pl-3 mt-1">
                2.1 Средства разработки · 2.2 Структура БД (Рисунок 1, Таблицы 2–7) · 2.3 Компоненты и алгоритм (Рисунки 2–3)
              </div>
            </div>
            <div className="py-1.5">
              <div className="font-semibold text-slate-900">3 РЕАЛИЗАЦИЯ И ПРОВЕРКА</div>
              <div className="text-xs text-slate-500 pl-3 mt-1">
                3.1 Интерфейс и код (Листинги 1–3, Рисунки 4–5) · 3.2 Тестирование (Таблица 8)
              </div>
            </div>
            <div className="py-1.5 font-medium">ЗАКЛЮЧЕНИЕ</div>
            <div className="py-1.5 font-medium">СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ (8 источников)</div>
            <div className="py-1.5 font-medium">ПРИЛОЖЕНИЕ А (SQL-скрипт БД) и ПРИЛОЖЕНИЕ Б (Запуск)</div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Eye className="w-4 h-4 text-slate-700" />
              <span>Иллюстрации, встроенные в DOCX</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {previews.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePreviewIdx(idx)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePreviewIdx === idx
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Рис. {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {previews[activePreviewIdx] && (
            <div className="space-y-3">
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-white p-2">
                <img
                  src={previews[activePreviewIdx].url}
                  alt={previews[activePreviewIdx].title}
                  className="w-full h-auto object-contain max-h-[420px]"
                />
              </div>
              <p className="text-xs text-center font-medium text-slate-700">
                {previews[activePreviewIdx].title}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
