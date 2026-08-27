import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'

import Login from './pages/Login'
import RedefinirSenha from './pages/RedefinirSenha'
import ShellPrincipal from './components/layout/ShellPrincipal'
import ListaProjetos from './pages/ListaProjetos'
import CriarProjeto from './pages/CriarProjeto'
import LayoutProjeto from './components/layout/LayoutProjeto'
import DetalhesProjeto from './pages/projeto/DetalhesProjeto'
import AdicionarFontes from './pages/projeto/AdicionarFontes'
import RevisarTranscricao from './pages/projeto/RevisarTranscricao'
import ProcessamentoIA from './pages/projeto/ProcessamentoIA'
import RevisarInformacoesExtraidas from './pages/projeto/RevisarInformacoesExtraidas'
import EditorBPMN from './pages/projeto/EditorBPMN'
import Pendencias from './pages/projeto/Pendencias'
import Artefatos from './pages/projeto/Artefatos'
import Validacao from './pages/projeto/Validacao'
import Exportar from './pages/projeto/Exportar'

function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { session, carregando } = useAuth()
  if (carregando) {
    return <div className="flex min-h-screen items-center justify-center bg-paper text-sm text-ink-soft">Carregando...</div>
  }
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />

          <Route
            element={
              <RotaProtegida>
                <ShellPrincipal />
              </RotaProtegida>
            }
          >
            <Route path="/projetos" element={<ListaProjetos />} />
            <Route path="/projetos/novo" element={<CriarProjeto />} />
          </Route>

          <Route
            path="/projetos/:id"
            element={
              <RotaProtegida>
                <LayoutProjeto />
              </RotaProtegida>
            }
          >
            <Route index element={<DetalhesProjeto />} />
            <Route path="fontes" element={<AdicionarFontes />} />
            <Route path="transcricao" element={<RevisarTranscricao />} />
            <Route path="processamento" element={<ProcessamentoIA />} />
            <Route path="revisao" element={<RevisarInformacoesExtraidas />} />
            <Route path="editor" element={<EditorBPMN />} />
            <Route path="pendencias" element={<Pendencias />} />
            <Route path="artefatos" element={<Artefatos />} />
            <Route path="validacao" element={<Validacao />} />
            <Route path="exportar" element={<Exportar />} />
          </Route>

          <Route path="/" element={<Navigate to="/projetos" replace />} />
          <Route path="*" element={<Navigate to="/projetos" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
