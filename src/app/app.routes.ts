import { Routes } from '@angular/router';
import { PainelComponent } from './pages/painel.component';
import { authGuard, gestorGuard } from './core/auth';
import { LoginComponent } from './pages/login.component';
import { LayoutComponent } from './pages/layout.component';
import { AtendimentoComponent } from './pages/atendimento.component';
import { ReservasComponent } from './pages/reservas.component';
import { ServicosComponent } from './pages/servicos.component';
import { CadeirasComponent } from './pages/cadeiras.component';
import { UtilizadoresComponent } from './pages/utilizadores.component';

export const routes: Routes = [
  { path: 'painel', component: PainelComponent },   // público, sem login
  { path: 'login', component: LoginComponent },
  {
    path: '', component: LayoutComponent, canActivate: [authGuard],
    children: [
      { path: 'atendimento', component: AtendimentoComponent },
      { path: 'reservas', component: ReservasComponent, canActivate: [gestorGuard] },
      { path: 'servicos', component: ServicosComponent, canActivate: [gestorGuard] },
      { path: 'cadeiras', component: CadeirasComponent, canActivate: [gestorGuard] },
      { path: 'utilizadores', component: UtilizadoresComponent, canActivate: [gestorGuard] },
      { path: '', redirectTo: 'atendimento', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];
