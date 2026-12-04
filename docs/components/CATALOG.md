# 81종 컴포넌트 전체 카탈로그 (CATALOG)

모든 컴포넌트는 **shadcn/ui (Next.js / React + Tailwind v4)** 경로(`@shared/ui/<slug>`)와 **Non-shadcn 순수 CSS** 대응 클래스(`.sp-*`) 및 실제 배치된 시안 경로를 함께 명세합니다.

| #   | 컴포넌트         | shadcn 경로 (`@shared/ui/...`) | Non-shadcn CSS 대응                                   | 시안 경로                                                |
| --- | ---------------- | ------------------------------ | ----------------------------------------------------- | -------------------------------------------------------- |
| 01  | Accordion        | `accordion`                    | `<details>` + `.sp-row`                               | `/developer-portal`, `/ai-workbench`                     |
| 02  | Alert            | `alert`                        | `.sp-alert[data-variant]`                             | `/paas-console`, `/developer-portal`                     |
| 03  | Alert Dialog     | `alert-dialog`                 | `.sp-overlay` + `.sp-btn[data-variant='destructive']` | `/workspace-settings`, `/tech-blog`                      |
| 04  | Article Filter   | `article-filter`               | `.sp-tabs` + `.sp-input` + `.sp-btn`                  | `/tech-blog`                                             |
| 05  | Aspect Ratio     | `aspect-ratio`                 | `aspect-ratio: 16 / 9`                                | `/media-studio`                                          |
| 06  | Attachment       | `attachment`                   | `.sp-badge` + `.sp-btn[data-size='xs']`               | `/ai-workbench`                                          |
| 07  | Avatar           | `avatar`                       | `width: 32px; border: 1px solid var(--sp-border)`     | `/workspace-settings`, `/tech-blog`                      |
| 08  | Badge            | `badge`                        | `.sp-badge[data-variant]`                             | `/paas-console`, `/developer-portal`, `/tech-blog`       |
| 09  | Breadcrumb       | `breadcrumb`                   | `<nav>` + `.sp-micro-label`                           | `/paas-console`, `/developer-portal`, `/tech-blog`       |
| 10  | Bubble           | `bubble`                       | `.sp-bubble[data-role]`                               | `/ai-workbench`                                          |
| 11  | Button           | `button`                       | `.sp-btn[data-variant][data-size]`                    | `/workspace-settings` 외 전체                            |
| 12  | Button Group     | `button-group`                 | `.sp-btn-group`                                       | `/ai-workbench`                                          |
| 13  | Calendar         | `calendar`                     | `.sp-grid-hairline` (7열)                             | `/paas-console`                                          |
| 14  | Card             | `card`                         | `.sp-card`, `.sp-card-header`, `.sp-card-content`     | `/workspace-settings`, `/developer-portal`               |
| 15  | Carousel         | `carousel`                     | `.sp-card` + `.sp-btn[data-size='icon-sm']`           | `/media-studio`                                          |
| 16  | Chart            | `chart`                        | `.sp-progress` + `.sp-tabular`                        | `/paas-console`                                          |
| 17  | Checkbox         | `checkbox`                     | `<input type='checkbox'>` + `--sp-radius-control`     | `/workspace-settings`, `/tech-blog`                      |
| 18  | Code Block       | `code-block`                   | `.sp-code-block`                                      | `/ai-workbench`, `/developer-portal`, `/tech-blog`       |
| 19  | Collapsible      | `collapsible`                  | `<details>` + `.sp-panel-header`                      | `/ai-workbench`                                          |
| 20  | Combobox         | `combobox`                     | `.sp-input` + `.sp-overlay`                           | `/paas-console`                                          |
| 21  | Command          | `command`                      | `.sp-overlay` + `.sp-input` + `.sp-kbd`               | `/ai-workbench`                                          |
| 22  | Comment Thread   | `comment-thread`               | `.sp-card` + `.sp-textarea` + `.sp-row`               | `/tech-blog`                                             |
| 23  | Context Menu     | `context-menu`                 | `.sp-overlay`                                         | `/paas-console`, `/media-studio`                         |
| 24  | Data Table       | `data-table`                   | `.sp-table-wrap` + `.sp-table`                        | `/paas-console`                                          |
| 25  | Date Picker      | `date-picker`                  | `.sp-btn[data-variant='outline']` + `.sp-overlay`     | `/paas-console`                                          |
| 26  | Dialog           | `dialog`                       | `.sp-overlay` + `.sp-card-header`                     | `/workspace-settings`, `/tech-blog`                      |
| 27  | Direction        | `direction`                    | `<div dir='ltr \| rtl'>`                              | `/ai-workbench`                                          |
| 28  | Drawer           | `drawer`                       | `.sp-overlay` (하단 고정)                             | `/workspace-settings`                                    |
| 29  | Dropdown Menu    | `dropdown-menu`                | `.sp-overlay`                                         | `/paas-console`, `ThemeBar`                              |
| 30  | Editor           | `editor`                       | `.sp-panel` + `contenteditable` + `.sp-prose`         | `/tech-blog`                                             |
| 31  | Empty            | `empty`                        | `.sp-empty` (+ `.sp-reticle`)                         | `/paas-console`, `/media-studio`, `/tech-blog`           |
| 32  | Field            | `field`                        | `.sp-field`, `.sp-field-hint`, `.sp-field-error`      | `/workspace-settings`                                    |
| 33  | Go To Top        | `go-to-top`                    | `.sp-btn[data-size='icon']` (fixed)                   | `apps/showcase/src/shared/providers` (전역)              |
| 34  | Hover Card       | `hover-card`                   | `.sp-overlay`                                         | `/ai-workbench`, `/media-studio`                         |
| 35  | Image Lightbox   | `image-lightbox`               | `.sp-overlay` + `<img>` + `.sp-tabular`               | `/tech-blog`                                             |
| 36  | Input            | `input`                        | `.sp-input`                                           | `/workspace-settings`, `/developer-portal`, `/tech-blog` |
| 37  | Input Group      | `input-group`                  | `display: flex` + `.sp-input`                         | `/ai-workbench`                                          |
| 38  | Input OTP        | `input-otp`                    | `.sp-input` (고정폭 `size-8` + `.sp-tabular`)         | `/workspace-settings`                                    |
| 39  | Item             | `item`                         | `.sp-row-list` + `.sp-row`                            | `/workspace-settings`                                    |
| 40  | Kbd              | `kbd`                          | `.sp-kbd`                                             | `/paas-console`, `/ai-workbench`, `/media-studio`        |
| 41  | Label            | `label`                        | `.sp-label`                                           | `/workspace-settings`                                    |
| 42  | Link Group       | `link-group`                   | `.sp-btn-group` + `<a>`                               | `/tech-blog`                                             |
| 43  | Log Feed         | `log-feed`                     | `.sp-card` + `.sp-row` + `.sp-textarea`               | `/tech-blog`                                             |
| 44  | Log Info List    | `log-info-list`                | `.sp-row-list` + `.sp-row` + `.sp-tabular`            | `/tech-blog`                                             |
| 45  | Markdown         | `markdown`                     | `.sp-prose` + `.sp-code-block` + `.sp-table`          | `/tech-blog`                                             |
| 46  | Marker           | `marker`                       | `.sp-marker` + `.sp-marker-dot`                       | `/ai-workbench`, `/tech-blog`                            |
| 47  | Media Image      | `media-image`                  | `.sp-skeleton` + `<img>`                              | `/tech-blog`                                             |
| 48  | Menubar          | `menubar`                      | `.sp-page-header` (`40px`) + `.sp-overlay`            | `/media-studio`                                          |
| 49  | Message          | `message`                      | `<article>` + `.sp-bubble`                            | `/ai-workbench`                                          |
| 50  | Message Scroller | `message-scroller`             | `.sp-list-scroll`                                     | `/ai-workbench`                                          |
| 51  | Native Select    | `native-select`                | `.sp-select`                                          | `/workspace-settings`                                    |
| 52  | Navigation Menu  | `navigation-menu`              | `<nav>` + `.sp-nav-item` + `.sp-overlay`              | `/developer-portal`                                      |
| 53  | Pagination       | `pagination`                   | `.sp-btn[data-size='bar']` + `.sp-tabular`            | `/paas-console`                                          |
| 54  | Paginator        | `paginator`                    | `.sp-btn-group` + `.sp-tabular`                       | `/tech-blog`                                             |
| 55  | Popover          | `popover`                      | `.sp-overlay`                                         | `/ai-workbench`, `/tech-blog`                            |
| 56  | Post Card        | `post-card`                    | `.sp-card` + `.sp-badge` + `.sp-tabular`              | `/tech-blog`                                             |
| 57  | Progress         | `progress`                     | `.sp-progress` + `.sp-progress-bar`                   | `/paas-console`                                          |
| 58  | Questionnaire    | `questionnaire`                | `<fieldset>` + `.sp-btn[data-variant='outline']`      | `/ai-workbench`                                          |
| 59  | Radio Group      | `radio-group`                  | `<input type='radio'>` + `.sp-row`                    | `/workspace-settings`                                    |
| 60  | Resizable        | `resizable`                    | `display: flex` + `1px` 리사이즈 바                   | `/ai-workbench`, `/media-studio`                         |
| 61  | Scroll Area      | `scroll-area`                  | `.sp-list-scroll`                                     | `/paas-console`, `/media-studio`                         |
| 62  | Scrollbar TOC    | `scrollbar-toc`                | `[data-bscroll-toc='true']`                           | `/tech-blog`                                             |
| 63  | Select           | `select`                       | `.sp-select`                                          | `/paas-console`                                          |
| 64  | Separator        | `separator`                    | `.sp-separator`                                       | `/workspace-settings`, `/media-studio`, `/tech-blog`     |
| 65  | Sheet            | `sheet`                        | `.sp-overlay` (좌/우 고정)                            | `/paas-console`                                          |
| 66  | Sidebar          | `sidebar`                      | `.sp-shell`, `.sp-sidebar`, `.sp-nav-item`            | `/paas-console`                                          |
| 67  | Skeleton         | `skeleton`                     | `.sp-skeleton`                                        | `/paas-console`, `/tech-blog`                            |
| 68  | Slider           | `slider`                       | `.sp-range`                                           | `/workspace-settings`, `/media-studio`                   |
| 69  | Spinner          | `spinner`                      | `16px` 회전 아이콘 (`role='status'`)                  | `/paas-console`, `/tech-blog`                            |
| 70  | Switch           | `switch`                       | `role='switch'` + `--sp-radius-control`               | `/workspace-settings`, `/tech-blog`                      |
| 71  | Table            | `table`                        | `.sp-table-wrap` + `.sp-table`                        | `/paas-console`, `/tech-blog`                            |
| 72  | Tabs             | `tabs`                         | `.sp-tabs` + `.sp-tab`                                | `/paas-console`, `/developer-portal`, `/tech-blog`       |
| 73  | Textarea         | `textarea`                     | `.sp-textarea`                                        | `/ai-workbench`, `/tech-blog`                            |
| 74  | Toast            | `toast`                        | `.sp-toast[data-variant]`                             | `apps/showcase/src/shared/providers` (전역)              |
| 75  | Toggle           | `toggle`                       | `.sp-segmented-item[aria-pressed]`                    | `/paas-console`                                          |
| 76  | Toggle Group     | `toggle-group`                 | `.sp-segmented` + `.sp-segmented-item`                | `/paas-console`, `/media-studio`                         |
| 77  | Tooltip          | `tooltip`                      | `.sp-overlay` (`shadow-md`)                           | `/paas-console`, `/media-studio`, `/tech-blog`           |
| 78  | Trace            | `trace`                        | `.sp-trace-row` + `.sp-marker`                        | `/ai-workbench`                                          |
| 79  | Typography       | `typography`                   | `.sp-micro-label`, `.sp-eyebrow`, `.sp-tabular`       | `/developer-portal`, `/`                                 |
| 80  | User Card        | `user-card`                    | `.sp-card` + `.sp-grid-hairline`                      | `/tech-blog`                                             |
| 81  | Virtual Scroll   | `virtual-scroll`               | `.sp-virtual-track[data-visible]`                     | `apps/showcase/src/shared/providers`, `/tech-blog`       |
