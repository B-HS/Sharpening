# 2026-12-03 — Next.js Server/Client 경계 재설계 및 FSD 단일 책임(SFC) 정립

## 대상 파일

- `packages/shadcn/components/*.tsx`, `packages/shadcn/internal/code-block-copy.client.tsx`
- `apps/showcase/src/shared/providers/app-providers.client.tsx`, `apps/showcase/src/app/layout.tsx`
- `apps/showcase/src/widgets/*/*.tsx` (6개 Server Component 위젯)
- `apps/showcase/src/features/*/*.client.tsx` (13개 단일 책임 Client 리프)
- `scripts/verify-system.ts`

## 리포트

초기 시안의 잘못된 RSC 리팩토링(`widgets/*` 검사만 피하기 위해 200줄 이상의 페이지 전체를 `features/*-client.tsx` 모놀리스로 옮기고, 1파일에 5개 컴포넌트를 export하며, `Radix*.Root`를 원시 재export하던 편법)을 전면 해체하고, Next.js 16 App Router와 `llm-rules` FSD 기준에 맞는 정석 경계로 재구축했다.

## 상세

1. **원시 Radix 재export 전수 제거**: 12개 컴포넌트 파일의 25개 `Radix*.Root` 점 표기 재export를 모두 명시적 arrow `FC` + `data-slot` 래퍼로 교체해 Turbopack RSC 프록시 경계 안정성과 스타일 슬롯 일관성을 확보했다.
2. **프리미티브 서버 우선 전환**: `CodeBlock`은 본문 마크업을 Server Component로 전환하고 복사 버튼만 `code-block-copy.client.tsx`로 분리했으며, `Pagination`은 `R-BMS`와 동일한 합성 Server Component 구조(`PaginationLink asChild` 지원)로 개편했다.
3. **모놀리스 해체 및 1파일 1컴포넌트(`*.client.tsx`) 강제**: `ConsoleShell`처럼 감싸는 레이아웃 상태는 `{children}` 인터리빙만 수행하고, 정적 KPI·표·빈 상태·문서는 `widgets/*`에서 직접 서버 렌더링하도록 분리했다. 모든 클라이언트 리프는 `features/*/*.client.tsx` 1파일 1컴포넌트로 분리했다.
