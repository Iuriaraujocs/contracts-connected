declare module 'express' {
  import type { Server } from 'node:http'

  export interface Request {
    query: Record<string, string | undefined>
  }

  export interface Response {
    status(code: number): this
    json(body: unknown): this
    type(contentType: string): this
    end(chunk?: string): void
  }

  export interface Application {
    use(...handlers: unknown[]): this
    get(path: string, handler: (req: Request, res: Response) => void): this
    listen(port: number, hostname: string, callback?: () => void): Server
  }

  export interface Router {
    use(...handlers: unknown[]): this
  }

  export interface ExpressStatic {
    (
      root: string,
      options?: { index?: string },
    ): (req: Request, res: Response, next: () => void) => void
  }

  interface ExpressFactory {
    (): Application
    static: ExpressStatic
    Router: () => Router
  }

  const express: ExpressFactory
  export default express
  export function Router(): Router
}