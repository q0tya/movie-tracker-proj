import LoginForm from '../components/LoginForm';

const LoginPage = () => {
    return (
        <div className="app-container" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh'
        }}>
            <LoginForm />
        </div>
    );
};

export default LoginPage;
