import { Navigate } from 'react-router-dom';

/**
 * ProtectedRoute – wraps a route element and redirects to /login
 * if no JWT token is found in localStorage.
 *
 * Optionally pass requiredRole ("student" | "mentor") to also
 * redirect if the logged-in user has a different role.
 */
function ProtectedRoute({ children, requiredRole }) {
    const token = localStorage.getItem('token');
    const user = (() => {
        try { return JSON.parse(localStorage.getItem('user') || 'null'); }
        catch { return null; }
    })();

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && user.role !== requiredRole) {
        // Redirect wrong-role users to their correct home
        if (user.role === 'admin') return <Navigate to="/admin" replace />;
        return <Navigate to={user.role === 'mentor' ? '/mentor' : '/dashboard'} replace />;
    }

    return children;
}

export default ProtectedRoute;
