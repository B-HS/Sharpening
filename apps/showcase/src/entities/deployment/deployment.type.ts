export type DeploymentEnvironment = 'prod' | 'staging' | 'preview'
export type DeploymentStatus = 'healthy' | 'degraded' | 'building'
export type WindowRange = '1h' | '24h' | '7d'
export type ConsoleViewState = 'ready' | 'loading' | 'error' | 'empty'

export type DeploymentRecord = {
    id: string
    service: string
    region: 'ap-northeast-2' | 'us-west-2' | 'eu-central-1'
    environment: DeploymentEnvironment
    status: DeploymentStatus
    latencyMs: number
    windowRange: WindowRange
    commit: string
}

export type QuotaItem = {
    id: string
    resource: string
    used: number
    limit: number
    unit: string
}
