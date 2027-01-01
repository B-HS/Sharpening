import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { $, Glob } from 'bun'

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PACKAGE_SOURCES_DIR = path.join(ROOT_DIR, 'ios', 'Sources', 'SharpeningUI')
const GALLERY_SOURCE = path.join(ROOT_DIR, 'fixtures', 'consumer-ios', 'GalleryApp.swift')
const BUILD_DIR = path.join(ROOT_DIR, 'dist', 'ios-gallery')
const APP_DIR = path.join(BUILD_DIR, 'Gallery.app')
const BUNDLE_ID = 'net.sharpening.gallery'
const MODULE_NAME = 'SharpeningUI'
const DEPLOYMENT_TARGET = 'arm64-apple-ios18.0-simulator'
const SETTLE_MILLISECONDS = 2500
const SCREENS = ['folders', 'list', 'menu', 'document', 'settings', 'form', 'confirm'] as const
const USAGE = '사용법: bun run ios:gallery <시뮬레이터 UDID> <사진을 둘 디렉터리> [--theme=light] [--palette=warm] [--text-size=accessibility-large]'

const readFlag = (name: string) =>
    process.argv
        .find((argument) => argument.startsWith(`--${name}=`))
        ?.split('=')
        .at(1)

const buildGallery = async () => {
    await rm(BUILD_DIR, { recursive: true, force: true })
    await mkdir(APP_DIR, { recursive: true })

    const sdk = (await $`xcrun --sdk iphonesimulator --show-sdk-path`.text()).trim()
    const sources = await Array.fromAsync(new Glob('**/*.swift').scan({ cwd: PACKAGE_SOURCES_DIR, absolute: true }))
    const common = ['-sdk', sdk, '-target', DEPLOYMENT_TARGET, '-swift-version', '6', '-parse-as-library']

    await $`xcrun swiftc ${common} -module-name ${MODULE_NAME} -emit-module -emit-module-path ${path.join(BUILD_DIR, `${MODULE_NAME}.swiftmodule`)} -emit-library -static -o ${path.join(BUILD_DIR, `lib${MODULE_NAME}.a`)} ${sources}`
    await $`xcrun swiftc ${common} -module-name Gallery -I ${BUILD_DIR} -L ${BUILD_DIR} -l${MODULE_NAME} -o ${path.join(APP_DIR, 'Gallery')} ${GALLERY_SOURCE}`
    await writeFile(
        path.join(APP_DIR, 'Info.plist'),
        JSON.stringify({
            CFBundleIdentifier: BUNDLE_ID,
            CFBundleExecutable: 'Gallery',
            CFBundleName: 'Gallery',
            CFBundlePackageType: 'APPL',
            CFBundleVersion: '1',
            CFBundleShortVersionString: '1.0',
            LSRequiresIPhoneOS: true,
            UILaunchScreen: {},
            UIDeviceFamily: [1],
        }),
        'utf8',
    )
    await $`plutil -convert binary1 ${path.join(APP_DIR, 'Info.plist')}`
}

const takePictures = async (simulator: string, outputDir: string) => {
    await mkdir(outputDir, { recursive: true })
    await $`xcrun simctl install ${simulator} ${APP_DIR}`

    const theme = readFlag('theme') ?? 'dark'
    const palette = readFlag('palette') ?? 'neutral'
    const textSize = readFlag('text-size') ?? 'large'
    await $`xcrun simctl ui ${simulator} content_size ${textSize}`
    await $`xcrun simctl launch --terminate-running-process ${simulator} ${BUNDLE_ID}`.quiet()

    for (const screen of SCREENS) {
        await $`xcrun simctl launch --terminate-running-process ${simulator} ${BUNDLE_ID} -screen ${screen} -theme ${theme} -palette ${palette}`.quiet()
        await Bun.sleep(SETTLE_MILLISECONDS)
        await $`xcrun simctl io ${simulator} screenshot ${path.join(outputDir, `${screen}.png`)}`.quiet()
    }

    await $`xcrun simctl ui ${simulator} content_size large`
    await $`xcrun simctl terminate ${simulator} ${BUNDLE_ID}`.quiet().nothrow()
}

if (import.meta.main) {
    const [simulator, outputDir] = process.argv.slice(2).filter((argument) => !argument.startsWith('--'))
    if (!simulator || !outputDir) {
        throw new Error(USAGE)
    }

    await buildGallery()
    await takePictures(simulator, path.resolve(outputDir))
}
