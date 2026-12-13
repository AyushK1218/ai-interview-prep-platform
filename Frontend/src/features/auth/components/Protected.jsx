import {useEffect, useState} from "react"
import {Navigate} from "react-router"
import {useAuth} from "../hooks/useAuth.js"
import {getMe} from "../services/auth.api.js"

const Protected = ({children}) => {

    const {user, setUser} = useAuth()
    const [checking, setChecking] = useState(true)
    const [error, setError] = useState(false)
    const [retryCount, setRetryCount] = useState(0)

    useEffect(() => {
        let active = true

        const checkSession = async () => {
            setChecking(true)
            setError(false)

            try {
                const data = await getMe()
                if (active) {
                    setUser(data.user)
                }
            } catch (err) {
                if (!active) {
                    return
                }

                if (err.response?.status === 401) {
                    setUser(null)
                } else {
                    setError(true)
                }
            } finally {
                if (active) {
                    setChecking(false)
                }
            }
        }

        checkSession()

        return () => {
            active = false
        }
    }, [retryCount, setUser])

    if (checking) {
        return <main><h1>Checking session...</h1></main>
    }

    if (error) {
        return (
            <main>
                <p>Unable to verify your session. Please try again.</p>
                <button onClick={() => setRetryCount((count) => count + 1)}>
                    Retry
                </button>
            </main>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}
export default Protected
