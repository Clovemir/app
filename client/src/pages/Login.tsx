import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Logo from '../components/Logo';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client' as 'client' | 'provider' | 'manager',
    phone: '',
    address: ''
  });
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

  const { login, register } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Por favor, preencha todos os campos');
      return;
    }
    
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      console.error('Erro no login:', err);
      let errorMessage = 'Erro ao fazer login';
      
      if (err.response) {
        // Erro do servidor
        errorMessage = err.response.data?.error || `Erro ${err.response.status}: ${err.response.statusText}`;
      } else if (err.message) {
        // Erro de rede ou timeout
        if (err.message.includes('timeout') || err.message.includes('Tempo de espera')) {
          errorMessage = 'Tempo de espera esgotado. Verifique se o servidor está rodando.';
        } else if (err.message.includes('Network Error') || err.message.includes('conexão')) {
          errorMessage = 'Erro de conexão. Verifique se o servidor backend está rodando na porta 3001.';
        } else {
          errorMessage = err.message;
        }
      } else {
        errorMessage = 'Erro desconhecido. Verifique se o servidor está rodando.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    if (password.length < 6) {
      errors.push('A senha deve ter pelo menos 6 caracteres');
    }
    if (password.length > 0 && password.length < 6) {
      errors.push('Senha muito curta');
    }
    return errors;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPasswordErrors([]);

    const pwdErrors = validatePassword(registerData.password);
    if (pwdErrors.length > 0) {
      setPasswordErrors(pwdErrors);
      setError('Por favor, corrija os erros na senha');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password,
        role: registerData.role,
        phone: registerData.phone || undefined,
        address: registerData.address || undefined
      });
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Erro ao registrar';
      setError(errorMessage);
      console.error('Erro no registro:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
          <Logo size="large" />
        </div>
        
        {!isRegister ? (
          <>
            <h2>Bem-vindo de volta!</h2>
            <form onSubmit={handleLogin}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="seu@email.com"
                />
              </div>
              <div className="form-group">
                <label>Senha</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>
            <p>
              Não tem conta?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(true); }}>
                Registrar-se
              </a>
            </p>
            <div className="info-text">
              <strong>Login de teste:</strong><br />
              admin@paisagismo.com / admin123
            </div>
          </>
        ) : (
          <>
            <h2>Criar Conta</h2>
            <form onSubmit={handleRegister}>
              {error && <div className="alert alert-error">{error}</div>}
              <div className="form-group">
                <label>Nome Completo</label>
                <input
                  type="text"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                  required
                  placeholder="Seu nome"
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                  required
                  placeholder="seu@email.com"
                />
              </div>
              <div className="form-group">
                <label>Senha</label>
                <input
                  type="password"
                  value={registerData.password}
                  onChange={(e) => {
                    setRegisterData({ ...registerData, password: e.target.value });
                    if (e.target.value.length > 0) {
                      setPasswordErrors(validatePassword(e.target.value));
                    } else {
                      setPasswordErrors([]);
                    }
                  }}
                  required
                  placeholder="Mínimo 6 caracteres"
                />
                {passwordErrors.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    {passwordErrors.map((err, idx) => (
                      <div key={idx} style={{ color: 'var(--color-danger)', fontSize: '12px', marginTop: '4px' }}>
                        • {err}
                      </div>
                    ))}
                  </div>
                )}
                {registerData.password.length >= 6 && passwordErrors.length === 0 && (
                  <div style={{ color: 'var(--color-success)', fontSize: '12px', marginTop: '4px' }}>
                    ✓ Senha válida
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Confirmar Senha</label>
                <input
                  type="password"
                  value={registerData.confirmPassword}
                  onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                  required
                  placeholder="Digite a senha novamente"
                />
                {registerData.confirmPassword && registerData.password !== registerData.confirmPassword && (
                  <div style={{ color: 'var(--color-danger)', fontSize: '12px', marginTop: '4px' }}>
                    As senhas não coincidem
                  </div>
                )}
                {registerData.confirmPassword && registerData.password === registerData.confirmPassword && registerData.password.length >= 6 && (
                  <div style={{ color: 'var(--color-success)', fontSize: '12px', marginTop: '4px' }}>
                    ✓ Senhas coincidem
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Tipo de Usuário</label>
                <select
                  value={registerData.role}
                  onChange={(e) => setRegisterData({ ...registerData, role: e.target.value as any })}
                  required
                >
                  <option value="client">Cliente</option>
                  <option value="provider">Prestador de Serviço</option>
                  <option value="manager">Gerente</option>
                </select>
              </div>
              <div className="form-group">
                <label>Telefone (opcional)</label>
                <input
                  type="tel"
                  value={registerData.phone}
                  onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div className="form-group">
                <label>Endereço (opcional)</label>
                <input
                  type="text"
                  value={registerData.address}
                  onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                  placeholder="Rua, número, bairro"
                />
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Criando conta...' : 'Criar Conta'}
              </button>
            </form>
            <p>
              Já tem conta?{' '}
              <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(false); }}>
                Fazer login
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Login;
