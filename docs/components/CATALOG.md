# 81종 컴포넌트 전체 카탈로그 (CATALOG)

모든 컴포넌트는 **shadcn/ui (Next.js / React + Tailwind v4)** 경로(`@shared/ui/<slug>`)와 **Non-shadcn 순수 CSS** 대응 클래스(`.sp-*`) 및 실제 배치된 시안 경로를 함께 명세합니다.

시안 경로 열에는 페이지 예시 경로(`/examples/<id>`), 메인(`/`), 전역 배치 표시(`apps/showcase/src/shared/providers`는 공용 프로바이더, `ThemeBar`는 상단 헤더)만 인라인 코드로 적습니다. `외 전체`는 앞에 적은 예시를 포함한 6종 전체를 뜻합니다. 문서 생성기(`bun run components:build`)는 이 열로 컴포넌트 문서의 `쓰인 페이지 예시`와 `/examples` 사용 매트릭스를 만들고, 그 밖의 값(예전 경로 `/<id>`, 오타)이 있으면 생성을 멈춥니다.

| #   | 컴포넌트         | shadcn 경로 (`@shared/ui/...`) | Non-shadcn CSS 대응                                   | 시안 경로                                                                           |
| --- | ---------------- | ------------------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 01  | Accordion        | `accordion`                    | `<details>` + `.sp-row`                               | `/examples/developer-portal`, `/examples/ai-workbench`                              |
| 02  | Alert            | `alert`                        | `.sp-alert[data-variant]`                             | `/examples/paas-console`, `/examples/developer-portal`                              |
| 03  | Alert Dialog     | `alert-dialog`                 | `.sp-overlay` + `.sp-btn[data-variant='destructive']` | `/examples/workspace-settings`, `/examples/tech-blog`                               |
| 04  | Article Filter   | `article-filter`               | `.sp-tabs` + `.sp-input` + `.sp-btn`                  | `/examples/tech-blog`                                                               |
| 05  | Aspect Ratio     | `aspect-ratio`                 | `aspect-ratio: 16 / 9`                                | `/examples/media-studio`                                                            |
| 06  | Attachment       | `attachment`                   | `.sp-badge` + `.sp-btn[data-size='xs']`               | `/examples/ai-workbench`                                                            |
| 07  | Avatar           | `avatar`                       | `width: 32px; border: 1px solid var(--sp-border)`     | `/examples/workspace-settings`, `/examples/tech-blog`                               |
| 08  | Badge            | `badge`                        | `.sp-badge[data-variant]`                             | `/examples/paas-console`, `/examples/developer-portal`, `/examples/tech-blog`       |
| 09  | Breadcrumb       | `breadcrumb`                   | `<nav>` + `.sp-micro-label`                           | `/examples/paas-console`, `/examples/developer-portal`, `/examples/tech-blog`       |
| 10  | Bubble           | `bubble`                       | `.sp-bubble[data-role]`                               | `/examples/ai-workbench`                                                            |
| 11  | Button           | `button`                       | `.sp-btn[data-variant][data-size]`                    | `/examples/workspace-settings` 외 전체                                              |
| 12  | Button Group     | `button-group`                 | `.sp-btn-group`                                       | `/examples/ai-workbench`                                                            |
| 13  | Calendar         | `calendar`                     | `.sp-grid-hairline` (7열)                             | `/examples/paas-console`                                                            |
| 14  | Card             | `card`                         | `.sp-card`, `.sp-card-header`, `.sp-card-content`     | `/examples/workspace-settings`, `/examples/developer-portal`                        |
| 15  | Carousel         | `carousel`                     | `.sp-card` + `.sp-btn[data-size='icon-sm']`           | `/examples/media-studio`                                                            |
| 16  | Chart            | `chart`                        | `.sp-progress` + `.sp-tabular`                        | `/examples/paas-console`                                                            |
| 17  | Checkbox         | `checkbox`                     | `<input type='checkbox'>` + `--sp-radius-control`     | `/examples/workspace-settings`, `/examples/tech-blog`                               |
| 18  | Code Block       | `code-block`                   | `.sp-code-block`                                      | `/examples/ai-workbench`, `/examples/developer-portal`, `/examples/tech-blog`       |
| 19  | Collapsible      | `collapsible`                  | `<details>` + `.sp-panel-header`                      | `/examples/ai-workbench`                                                            |
| 20  | Combobox         | `combobox`                     | `.sp-input` + `.sp-overlay`                           | `/examples/paas-console`                                                            |
| 21  | Command          | `command`                      | `.sp-overlay` + `.sp-input` + `.sp-kbd`               | `/examples/ai-workbench`                                                            |
| 22  | Comment Thread   | `comment-thread`               | `.sp-card` + `.sp-textarea` + `.sp-row`               | `/examples/tech-blog`                                                               |
| 23  | Context Menu     | `context-menu`                 | `.sp-overlay`                                         | `/examples/paas-console`, `/examples/media-studio`                                  |
| 24  | Data Table       | `data-table`                   | `.sp-table-wrap` + `.sp-table`                        | `/examples/paas-console`                                                            |
| 25  | Date Picker      | `date-picker`                  | `.sp-btn[data-variant='outline']` + `.sp-overlay`     | `/examples/paas-console`                                                            |
| 26  | Dialog           | `dialog`                       | `.sp-overlay` + `.sp-card-header`                     | `/examples/workspace-settings`, `/examples/tech-blog`                               |
| 27  | Direction        | `direction`                    | `<div dir='ltr \| rtl'>`                              | `/examples/ai-workbench`                                                            |
| 28  | Drawer           | `drawer`                       | `.sp-overlay` (하단 고정)                             | `/examples/workspace-settings`                                                      |
| 29  | Dropdown Menu    | `dropdown-menu`                | `.sp-overlay`                                         | `/examples/paas-console`, `ThemeBar`                                                |
| 30  | Editor           | `editor`                       | `.sp-panel` + `contenteditable` + `.sp-prose`         | `/examples/tech-blog`                                                               |
| 31  | Empty            | `empty`                        | `.sp-empty` (+ `.sp-reticle`)                         | `/examples/paas-console`, `/examples/media-studio`, `/examples/tech-blog`           |
| 32  | Field            | `field`                        | `.sp-field`, `.sp-field-hint`, `.sp-field-error`      | `/examples/workspace-settings`                                                      |
| 33  | Go To Top        | `go-to-top`                    | `.sp-btn[data-size='icon']` (fixed)                   | `apps/showcase/src/shared/providers` (전역)                                         |
| 34  | Hover Card       | `hover-card`                   | `.sp-overlay`                                         | `/examples/ai-workbench`, `/examples/media-studio`                                  |
| 35  | Image Lightbox   | `image-lightbox`               | `.sp-overlay` + `<img>` + `.sp-tabular`               | `/examples/tech-blog`                                                               |
| 36  | Input            | `input`                        | `.sp-input`                                           | `/examples/workspace-settings`, `/examples/developer-portal`, `/examples/tech-blog` |
| 37  | Input Group      | `input-group`                  | `display: flex` + `.sp-input`                         | `/examples/ai-workbench`                                                            |
| 38  | Input OTP        | `input-otp`                    | `.sp-input` (고정폭 `size-8` + `.sp-tabular`)         | `/examples/workspace-settings`                                                      |
| 39  | Item             | `item`                         | `.sp-row-list` + `.sp-row`                            | `/examples/workspace-settings`                                                      |
| 40  | Kbd              | `kbd`                          | `.sp-kbd`                                             | `/examples/paas-console`, `/examples/ai-workbench`, `/examples/media-studio`        |
| 41  | Label            | `label`                        | `.sp-label`                                           | `/examples/workspace-settings`                                                      |
| 42  | Link Group       | `link-group`                   | `.sp-btn-group` + `<a>`                               | `/examples/tech-blog`                                                               |
| 43  | Log Feed         | `log-feed`                     | `.sp-card` + `.sp-row` + `.sp-textarea`               | `/examples/tech-blog`                                                               |
| 44  | Log Info List    | `log-info-list`                | `.sp-row-list` + `.sp-row` + `.sp-tabular`            | `/examples/tech-blog`                                                               |
| 45  | Markdown         | `markdown`                     | `.sp-prose` + `.sp-code-block` + `.sp-table`          | `/examples/tech-blog`                                                               |
| 46  | Marker           | `marker`                       | `.sp-marker` + `.sp-marker-dot`                       | `/examples/ai-workbench`, `/examples/tech-blog`                                     |
| 47  | Media Image      | `media-image`                  | `.sp-skeleton` + `<img>`                              | `/examples/tech-blog`                                                               |
| 48  | Menubar          | `menubar`                      | `.sp-page-header` (`40px`) + `.sp-overlay`            | `/examples/media-studio`                                                            |
| 49  | Message          | `message`                      | `<article>` + `.sp-bubble`                            | `/examples/ai-workbench`                                                            |
| 50  | Message Scroller | `message-scroller`             | `.sp-list-scroll`                                     | `/examples/ai-workbench`                                                            |
| 51  | Native Select    | `native-select`                | `.sp-select`                                          | `/examples/workspace-settings`                                                      |
| 52  | Navigation Menu  | `navigation-menu`              | `<nav>` + `.sp-nav-item` + `.sp-overlay`              | `/examples/developer-portal`                                                        |
| 53  | Pagination       | `pagination`                   | `.sp-btn[data-size='bar']` + `.sp-tabular`            | `/examples/paas-console`                                                            |
| 54  | Paginator        | `paginator`                    | `.sp-btn-group` + `.sp-tabular`                       | `/examples/tech-blog`                                                               |
| 55  | Popover          | `popover`                      | `.sp-overlay`                                         | `/examples/ai-workbench`, `/examples/tech-blog`                                     |
| 56  | Post Card        | `post-card`                    | `.sp-card` + `.sp-badge` + `.sp-tabular`              | `/examples/tech-blog`                                                               |
| 57  | Progress         | `progress`                     | `.sp-progress` + `.sp-progress-bar`                   | `/examples/paas-console`                                                            |
| 58  | Questionnaire    | `questionnaire`                | `<fieldset>` + `.sp-btn[data-variant='outline']`      | `/examples/ai-workbench`                                                            |
| 59  | Radio Group      | `radio-group`                  | `<input type='radio'>` + `.sp-row`                    | `/examples/workspace-settings`                                                      |
| 60  | Resizable        | `resizable`                    | `display: flex` + `1px` 리사이즈 바                   | `/examples/ai-workbench`, `/examples/media-studio`                                  |
| 61  | Scroll Area      | `scroll-area`                  | `.sp-list-scroll`                                     | `/examples/paas-console`, `/examples/media-studio`                                  |
| 62  | Scrollbar TOC    | `scrollbar-toc`                | `[data-bscroll-toc='true']`                           | `/examples/tech-blog`                                                               |
| 63  | Select           | `select`                       | `.sp-select`                                          | `/examples/paas-console`                                                            |
| 64  | Separator        | `separator`                    | `.sp-separator`                                       | `/examples/workspace-settings`, `/examples/media-studio`, `/examples/tech-blog`     |
| 65  | Sheet            | `sheet`                        | `.sp-overlay` (좌/우 고정)                            | `/examples/paas-console`                                                            |
| 66  | Sidebar          | `sidebar`                      | `.sp-shell`, `.sp-sidebar`, `.sp-nav-item`            | `/examples/paas-console`                                                            |
| 67  | Skeleton         | `skeleton`                     | `.sp-skeleton`                                        | `/examples/paas-console`, `/examples/tech-blog`                                     |
| 68  | Slider           | `slider`                       | `.sp-range`                                           | `/examples/workspace-settings`, `/examples/media-studio`                            |
| 69  | Spinner          | `spinner`                      | `16px` 회전 아이콘 (`role='status'`)                  | `/examples/paas-console`, `/examples/tech-blog`                                     |
| 70  | Switch           | `switch`                       | `role='switch'` + `--sp-radius-control`               | `/examples/workspace-settings`, `/examples/tech-blog`                               |
| 71  | Table            | `table`                        | `.sp-table-wrap` + `.sp-table`                        | `/examples/paas-console`, `/examples/tech-blog`                                     |
| 72  | Tabs             | `tabs`                         | `.sp-tabs` + `.sp-tab`                                | `/examples/paas-console`, `/examples/developer-portal`, `/examples/tech-blog`       |
| 73  | Textarea         | `textarea`                     | `.sp-textarea`                                        | `/examples/ai-workbench`, `/examples/tech-blog`                                     |
| 74  | Toast            | `toast`                        | `.sp-toast[data-variant]`                             | `apps/showcase/src/shared/providers` (전역)                                         |
| 75  | Toggle           | `toggle`                       | `.sp-segmented-item[aria-pressed]`                    | `/examples/paas-console`                                                            |
| 76  | Toggle Group     | `toggle-group`                 | `.sp-segmented` + `.sp-segmented-item`                | `/examples/paas-console`, `/examples/media-studio`                                  |
| 77  | Tooltip          | `tooltip`                      | `.sp-overlay` (`shadow-md`)                           | `/examples/paas-console`, `/examples/media-studio`, `/examples/tech-blog`           |
| 78  | Trace            | `trace`                        | `.sp-trace-row` + `.sp-marker`                        | `/examples/ai-workbench`                                                            |
| 79  | Typography       | `typography`                   | `.sp-micro-label`, `.sp-eyebrow`, `.sp-tabular`       | `/examples/developer-portal`, `/`                                                   |
| 80  | User Card        | `user-card`                    | `.sp-card` + `.sp-grid-hairline`                      | `/examples/tech-blog`                                                               |
| 81  | Virtual Scroll   | `virtual-scroll`               | `.sp-virtual-track[data-visible]`                     | `apps/showcase/src/shared/providers`, `/examples/tech-blog`                         |
