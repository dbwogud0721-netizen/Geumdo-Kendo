import PageHeader from '@/components/PageHeader';
import { SCHEDULE_TABLE, SCHEDULE_NOTE, REGISTRATION_HOURS, CONTACT, KAKAO_OPEN_CHAT_URL } from '@/lib/data';

export const metadata = { title: '온라인 접수실 | 금도검도관' };

export default function SchedulePage() {
  return (
    <>
      <PageHeader label="Schedule" title="온라인 접수실" description="수련 시간표와 등록 안내입니다." />

      <section className="py-20 bg-white">
        <div className="mx-auto max-w-4xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Schedule */}
            <div>
              <h2 className="text-xl font-bold text-navy-900 mb-2">검도장 시간표</h2>
              <div className="w-8 h-0.5 bg-gold-400 mb-8" />
              <div className="border border-gray-200 overflow-hidden">
                <div className="bg-navy-900 px-6 py-3">
                  <span className="text-sm font-medium text-white">수련 시간</span>
                </div>
                {SCHEDULE_TABLE.map((row, i) => (
                  <div
                    key={row.label}
                    className={`flex items-center gap-4 px-6 py-4 ${
                      i !== SCHEDULE_TABLE.length - 1 ? 'border-b border-gray-100' : 'bg-gray-50'
                    }`}
                  >
                    <span className="w-8 shrink-0 text-xs font-bold text-navy-900">{row.label}</span>
                    <span className="flex-1 text-sm text-gray-800">
                      {row.time}
                      {'note' in row && (
                        <span className="ml-2 text-xs text-amber-700">{row.note}</span>
                      )}
                    </span>
                    <span className="text-xs text-gray-400">{row.duration}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm font-semibold text-gray-900">{SCHEDULE_NOTE}</p>
            </div>

            {/* Registration info */}
            <div>
              <h2 className="text-xl font-bold text-navy-900 mb-2">등록 안내</h2>
              <div className="w-8 h-0.5 bg-gold-400 mb-8" />
              <div className="bg-navy-50 border border-gray-200 p-6 space-y-4">
                <p className="text-sm text-gray-600 leading-relaxed">
                  수련 등록은 아래 연락처로 문의하시거나 도장에 방문하시면 안내드립니다.
                </p>
                <div className="flex flex-col gap-3 pt-2">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold text-navy-900">전화</span>{' '}
                    {CONTACT.phone}
                  </p>
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold text-navy-900">관장님</span>{' '}
                    {CONTACT.mobile}
                  </p>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  {REGISTRATION_HOURS.map((h) => (
                    <p key={h} className="text-sm text-gray-600">{h}</p>
                  ))}
                </div>
              </div>
              <p className="mt-5 text-sm font-semibold text-navy-900">일일체험 예약 가능합니다</p>
              <a
                href={KAKAO_OPEN_CHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-opacity hover:opacity-85"
                style={{ background: '#FEE500', color: '#191919', borderRadius: 3 }}
              >
                <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
                  <path d="M10 2C5.03 2 1 5.19 1 9.1c0 2.44 1.48 4.6 3.74 5.87l-.9 3.3a.3.3 0 0 0 .45.33L8.4 16.4c.52.07 1.06.1 1.6.1 4.97 0 9-3.19 9-7.1C19 5.19 14.97 2 10 2z" />
                </svg>
                카카오톡 오픈채팅으로 문의하기
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}