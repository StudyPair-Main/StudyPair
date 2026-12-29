import { useEffect } from 'react'
import toast from 'react-hot-toast'

export default function NetworkWatcher() {
    useEffect(() => {
        const goOffline = () =>
            toast.error("You're offline. Check your connection.", { id: 'network', duration: Infinity })
        const goOnline = () =>
            toast.success("You're back online.", { id: 'network', duration: 3000 })

        if (!navigator.onLine) goOffline()

        window.addEventListener('offline', goOffline)
        window.addEventListener('online', goOnline)
        return () => {
            window.removeEventListener('offline', goOffline)
            window.removeEventListener('online', goOnline)
        }
    }, [])

    return null
}