import type { ContentBlock } from "@platform/components/public/ContentPageLayout";

/** Un bloc de contenu (module de cours, section de page) : texte riche, ou paragraphes, liste et sous-parties. */
export default function BlockView({ block }: { block: ContentBlock }) {
  return (
    <div className="rich">
      {block.html ? <div dangerouslySetInnerHTML={{ __html: block.html }} /> : block.paras?.map((para, index) => <p key={index}>{para}</p>)}
      {block.highlight && <p className="rounded-2xl bg-brand-soft px-3.5 py-2.5 font-medium text-brand-dark">{block.highlight}</p>}
      {block.list && (
        <div>
          {block.list.intro && <p>{block.list.intro}</p>}
          <ul>
            {block.list.items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {block.afterHtml ? <div dangerouslySetInnerHTML={{ __html: block.afterHtml }} /> : block.after?.map((para, index) => <p key={index}>{para}</p>)}
      {block.subs?.map((sub, index) => (
        <div key={index}>
          <h3>{sub.title}</h3>
          <BlockView block={sub} />
        </div>
      ))}
    </div>
  );
}
