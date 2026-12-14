import JsonLd from '@/components/JsonLd';

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqSectionProps {
  items: FaqItem[];
  heading?: string;
  /** Unique id suffix so pages with more than one FAQ block stay valid. */
  id?: string;
}

/**
 * Visible FAQ block + matching FAQPage structured data.
 *
 * Google requires the FAQPage schema to mirror on-page content exactly, so both
 * are rendered from the same `items` array. Questions use <h3> (the page <h1>
 * stays unique) inside a description list for clean semantic structure.
 */
export function FaqSection({
  items,
  heading = 'Frequently asked questions',
  id = 'faq',
}: FaqSectionProps) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby={`${id}-heading`} className="border-t border-white/10 pt-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }}
      />

      <h2
        id={`${id}-heading`}
        className="text-lg sm:text-2xl font-black text-white"
      >
        {heading}
      </h2>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.question}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <dt className="text-sm font-bold text-white">{item.question}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate-400">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default FaqSection;
