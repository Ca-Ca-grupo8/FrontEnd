import api from "./api"
import { fetchAllPages } from "../utils/fetchAllPages"

export const revendedoraApi = {
    criarRevendedora: async (payload) => {
        const response = await api.post("/revendedoras", payload);
        return response.data;
    },
    editarRevendedora: async (id, payload) => {
        const response = await api.patch(`/revendedoras/${id}`, payload);
        return response.data;
    },
    alterarStatusRevendedora: async (id, ativo) => {
        await api.patch(`/revendedoras/${id}`, { ativo });
    },
    listarRevendedoras: async () => {
        return fetchAllPages((page) =>
            api.get("/revendedoras", { params: { page } }).then(r => r.data)
        );
    },
    listarRevendedorasMaletaAberta: async () => {
        return fetchAllPages((page) =>
            api.get("/revendedoras/maleta-aberta", { params: { page } }).then(r => r.data)
        );
    },
    // Rota antiga (ranking): RevendedoraRankingDto, usada pela dashboard.
    buscarRankingMaisVendas: async (params = {}) => {
        const response = await api.get("/revendedoras/mais-vendas", { params });
        return response.data;
    },
    // Rota nova (detalhada): RevendedoraResponseDto paginado, usada na listagem.
    listarRevendedorasMaisVendas: async (params = {}, { signal } = {}) => {
        const response = await api.get("/revendedoras/listagemComFiltros", { params, signal });
        return response.data;
    }
}