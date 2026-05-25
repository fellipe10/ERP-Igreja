import axios from 'axios';

// Instância separada para o Super Admin — sem X-Tenant-ID, sem auth de igreja
const superAdminApi = axios.create({
    baseURL: '/api/super-admin',
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

// Injeta o token do super admin em cada requisição
superAdminApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('erp_super_admin_token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
});

// ── Types ──────────────────────────────────────────────────────────────────

export interface SuperAdminUser {
    email: string;
    nome: string;
    perfil: string;
}

export interface TenantItem {
    id: number;
    slug: string;
    name: string;
    schemaName: string;
    active: boolean;
    // Presentes apenas na resposta de criação
    adminEmail?: string;
    adminSenhaInicial?: string;
}

export interface CreateTenantPayload {
    slug: string;
    name: string;
}

// ── API ────────────────────────────────────────────────────────────────────

export const superAdminApi_ = {
    login: async (email: string, senha: string): Promise<{ token: string; user: SuperAdminUser }> => {
        const { data } = await superAdminApi.post('/auth/login', { email, senha });
        return {
            token: data.accessToken,
            user: { email: data.email, nome: data.nome, perfil: data.perfil },
        };
    },

    listarIgrejas: async (): Promise<TenantItem[]> => {
        const { data } = await superAdminApi.get('/tenants');
        return data;
    },

    criarIgreja: async (payload: CreateTenantPayload): Promise<TenantItem> => {
        const { data } = await superAdminApi.post('/tenants', payload);
        return data;
    },

    impersonar: async (slug: string): Promise<{
        accessToken: string;
        refreshToken: string;
        email: string;
        nome: string;
        perfil: string;
        tenant: string;
    }> => {
        const { data } = await superAdminApi.post(`/tenants/${slug}/impersonate`);
        return data;
    },

    toggleAtivo: async (slug: string): Promise<TenantItem> => {
        const { data } = await superAdminApi.patch(`/tenants/${slug}/toggle-ativo`);
        return data;
    },

    excluirIgreja: async (slug: string, senha: string): Promise<void> => {
        await superAdminApi.delete(`/tenants/${slug}`, { data: { senha } });
    },
};
