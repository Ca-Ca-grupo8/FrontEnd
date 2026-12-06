import api from "./api"

export const arquivoApi = {
    // Troca a foto da joia; se a joia ainda não tem foto, cadastra a primeira.
    atualizarFotoJoia: async (joiaId, arquivo) => {
        const formData = new FormData();
        formData.append("arquivo", arquivo);

        const response = await api.put(`/arquivos/joia/${joiaId}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        })

        return response.data
    }
}
