import { adminDocumentSchema } from '@entities/admin-console/admin-console.schema'
import { extractMarkdownToc } from '@shared/ui/markdown'

const EDITOR_LINE_MARK = '\u{200B}'

export const removeEditorLineMarks = (body: string) => body.replaceAll(EDITOR_LINE_MARK, '')

const hasTopHeading = (body: string) => extractMarkdownToc(removeEditorLineMarks(body)).some(({ level }) => level === 1)

export const documentEditorSchema = adminDocumentSchema.extend({
    body: adminDocumentSchema.shape.body.refine((body) => !hasTopHeading(body), '본문 제목은 ##부터 쓰세요. #은 문서 제목에만 씁니다.'),
})
