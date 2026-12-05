import Link from 'next/link'
import type { FC } from 'react'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import { SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { CoverageMatrix } from '@features/coverage-matrix/coverage-matrix.client'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@shared/ui/accordion'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@shared/ui/breadcrumb'
import { CodeBlock } from '@shared/ui/code-block'
import { GoToTopRail } from '@shared/ui/go-to-top'
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@shared/ui/navigation-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'
import { Typography } from '@shared/ui/typography'

const NEXT_SHADCN_SNIPPET = `@import 'tailwindcss';
@import '@sharpening/shadcn/theme';

export const DeployAction = () => (
    <Button variant='signal' size='default'>배포 실행</Button>
)`

const CSS_ONLY_SNIPPET = `<link rel="stylesheet" href="@sharpening/css/sharpening.css" />
<button class="sp-btn" data-variant="signal">배포 실행</button>`

const GLOBAL_USAGE_LABEL = '전역'

const COVERAGE_ITEMS = COMPONENT_DOCS.map((doc) => {
    const primaryExample = SHOWCASE_LIST.find((showcase) => showcase.id === doc.usage.examples.at(0)?.id)

    return {
        slug: doc.slug,
        name: doc.name,
        categoryTitle: doc.category.title,
        usageLabel: [
            ...(primaryExample ? [`${primaryExample.index} ${primaryExample.navLabel}`] : []),
            ...(doc.usage.isUsedGlobally ? [GLOBAL_USAGE_LABEL] : []),
        ].join(' · '),
    }
})

export const DeveloperPortal: FC = () => (
    <div className='flex flex-1 flex-col'>
        <div
            data-sticky-chrome='sub-bar'
            className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card px-0 md:sticky md:top-header md:z-20'>
            <NavigationMenu>
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger className='w-36 justify-between px-3.5 md:w-rail'>시작하기</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <div className='flex flex-col gap-1'>
                                <NavigationMenuLink href='#quickstart'>빠른 설치 (Next.js / CSS / Expo)</NavigationMenuLink>
                                <NavigationMenuLink href='#coverage'>{COMPONENT_DOCS.length}종 컴포넌트 커버리지</NavigationMenuLink>
                            </div>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuLink href='#coverage' className='px-3.5 xl:w-bar-cell xl:justify-start'>
                            컴포넌트 인덱스
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuLink href='#faq' className='px-3.5 xl:w-bar-cell xl:justify-start'>
                            AI 확장 FAQ
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
            <div className='hidden w-20 shrink-0 items-center justify-center border-s border-border font-mono text-2xs text-signal tabular-nums sm:flex'>
                {COMPONENT_DOCS.length}/{COMPONENT_DOCS.length}
            </div>
        </div>

        <section className='grid gap-px border-b border-border bg-border xl:grid-cols-12'>
            <div className='flex min-w-0 flex-col justify-between bg-card p-4 sm:p-6 xl:col-span-7'>
                <div className='flex flex-col gap-2.5'>
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <Link href='/'>Sharpening</Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>개발자 포털</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>

                    <Typography variant='eyebrow'>EDITORIAL DOCUMENTATION & COMPONENT HUB</Typography>
                    <Typography variant='h1'>AI-Driven 멀티프레임워크 디자인 시스템</Typography>
                    <Typography variant='doc'>
                        Sharpening은 Next.js App Router + shadcn/ui 네이티브 계층, 프레임워크 무관 순수 CSS(.sp-*), React Native(Expo) 토큰 모듈을
                        단일 JSON 진실 소스에서 생성합니다.
                    </Typography>
                </div>

                <div id='quickstart' className='pt-4'>
                    <Tabs defaultValue='shadcn' className='border border-border bg-card'>
                        <TabsList variant='fitted'>
                            <TabsTrigger value='shadcn'>Next.js + shadcn/ui</TabsTrigger>
                            <TabsTrigger value='css'>Non-shadcn (Nuxt · Svelte · HTML)</TabsTrigger>
                        </TabsList>
                        <TabsContent value='shadcn'>
                            <CodeBlock code={NEXT_SHADCN_SNIPPET} language='tsx' filename='globals.css + deploy-action.tsx' className='border-0' />
                        </TabsContent>
                        <TabsContent value='css'>
                            <CodeBlock code={CSS_ONLY_SNIPPET} language='html' filename='index.html' className='border-0' />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            <div id='faq' className='flex flex-col justify-between gap-4 bg-card p-4 sm:p-6 xl:col-span-5'>
                <Alert variant='info'>
                    <AlertTitle>AI 자동 확장 및 RSC 경계 검증 내장</AlertTitle>
                    <AlertDescription>
                        신규 컴포넌트 편입은 docs/ai/EXTENDING-SHADCN.md 10단계를 따르며, scripts/verify-system.ts가 금지 클래스·주석·1px 불변식·RSC
                        경계·SFC 규칙을 자동 검사합니다.
                    </AlertDescription>
                </Alert>

                <div>
                    <h2 className='mb-2 text-xs font-semibold text-foreground'>자주 묻는 질문</h2>
                    <Accordion type='single' collapsible defaultValue='q1'>
                        <AccordionItem value='q1'>
                            <AccordionTrigger>Next.js App Router에서 SSR과 CSR 컴포넌트는 어떻게 분리하나요?</AccordionTrigger>
                            <AccordionContent>
                                app 경로의 page·layout과 widgets 레이어는 Server Component로 유지하고, useState·이벤트 핸들러·브라우저 API가 꼭 필요한
                                최소 리프만 features 슬라이스 하위 .client.tsx 단일 컴포넌트로 분리합니다.
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value='q2'>
                            <AccordionTrigger>Nuxt나 Svelte 프로젝트에서는 어떻게 적용하나요?</AccordionTrigger>
                            <AccordionContent>
                                @sharpening/css(또는 @sharpening/css/sharpening.css)를 전역 임포트해 .sp-* 클래스를 바로 쓰거나, @import
                                &apos;tailwindcss&apos; 뒤에 @import &apos;@sharpening/shadcn/theme&apos;을 불러와 shadcn-vue / shadcn-svelte에
                                연결합니다.
                            </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value='q3'>
                            <AccordionTrigger>React Native(Expo)에서는 무엇을 참조하나요?</AccordionTrigger>
                            <AccordionContent>
                                @sharpening/native/tokens의 SHARPENING_NATIVE_TOKENS와 docs/adapters/react-native-expo.md의 hairlineWidth·tabular-nums
                                규칙을 함께 사용합니다.
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
            </div>
        </section>

        <div id='coverage' className='flex-1 p-4 sm:p-6'>
            <CoverageMatrix items={COVERAGE_ITEMS} />
        </div>
        <GoToTopRail />
    </div>
)
