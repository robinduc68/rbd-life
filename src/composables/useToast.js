import { useMessage } from 'naive-ui'
export function useToast() {
  const message = useMessage()
  return {
    ok: (t) => message.success(t),
    err: (t) => message.error(t),
    info: (t) => message.info(t),
  }
}
