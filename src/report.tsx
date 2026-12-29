import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
export default function Report({ children }: { children: string }) {
  return (
    <Markdown
      skipHtml
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h2>{children}</h2>,
        table: ({ children }) => (
          <div className="report-table" tabIndex={0} role="region" aria-label="Technical data">
            <table>{children}</table>
          </div>
        ),
      }}
    >
      {children}
    </Markdown>
  )
}
