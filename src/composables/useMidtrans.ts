declare global {
  interface Window {
    snap: {
      pay: (
        snapToken: string,
        options: {
          onSuccess?: (result: Record<string, unknown>) => void
          onPending?: (result: Record<string, unknown>) => void
          onError?: (result: Record<string, unknown>) => void
          onClose?: () => void
        }
      ) => void
    }
  }
}

export interface MidtransResult {
  status: 'success' | 'pending' | 'error' | 'close'
  result?: Record<string, unknown>
}

export function useMidtrans() {
  function pay(snapToken: string): Promise<MidtransResult> {
    return new Promise((resolve) => {
      window.snap.pay(snapToken, {
        onSuccess: (result) => resolve({ status: 'success', result }),
        onPending: (result) => resolve({ status: 'pending', result }),
        onError: (result) => resolve({ status: 'error', result }),
        onClose: () => resolve({ status: 'close' }),
      })
    })
  }

  return { pay }
}
