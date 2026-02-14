declare module "socket.io-client" {
  export type Socket = {
    auth?: { token?: string };
    connected?: boolean;
    on: (event: string, listener: (...args: any[]) => void) => void;
    off: (event: string, listener?: (...args: any[]) => void) => void;
    disconnect: () => void;
  };

  export function io(url: string, options?: Record<string, any>): Socket;
}

