import type React from "react";
import type {
  StrapiBlock,
  StrapiInlineNode,
  StrapiTextNode,
} from "@/lib/strapi";

function renderInline(node: StrapiInlineNode, i: number): React.ReactNode {
  if (node.type === "link") {
    return (
      <a key={i} href={node.url} className="rt-link" target="_blank" rel="noopener noreferrer">
        {node.children.map((c, j) => renderInline(c, j))}
      </a>
    );
  }
  const t = node as StrapiTextNode;
  let el: React.ReactNode = t.text;
  if (t.bold) el = <strong key={i}>{el}</strong>;
  if (t.italic) el = <em key={i}>{el}</em>;
  if (t.underline) el = <u key={i}>{el}</u>;
  if (t.strikethrough) el = <s key={i}>{el}</s>;
  if (t.code) el = <code key={i} className="rt-inline-code">{el}</code>;
  return <span key={i}>{el}</span>;
}

export function RichText({ blocks }: { blocks: StrapiBlock[] }) {
  return (
    <div className="rich-text">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={i}>
                {block.children.map((c, j) => renderInline(c, j))}
              </p>
            );
          case "heading": {
            const Tag = `h${block.level}` as keyof React.JSX.IntrinsicElements;
            return (
              <Tag key={i}>
                {block.children.map((c, j) => renderInline(c, j))}
              </Tag>
            );
          }
          case "list":
            return block.format === "ordered" ? (
              <ol key={i}>
                {block.children.map((item, j) => (
                  <li key={j}>
                    {item.children.map((c, k) => renderInline(c, k))}
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={i}>
                {block.children.map((item, j) => (
                  <li key={j}>
                    {item.children.map((c, k) => renderInline(c, k))}
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote key={i}>
                {block.children.map((c, j) => renderInline(c, j))}
              </blockquote>
            );
          case "code":
            return (
              <pre key={i}>
                <code>{block.children.map((c, j) => renderInline(c, j))}</code>
              </pre>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
