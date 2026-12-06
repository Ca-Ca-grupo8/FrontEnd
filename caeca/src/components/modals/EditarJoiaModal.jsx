import { useEffect, useState } from "react";
import { useFecharComEsc } from "../../hooks/useFecharComEsc";
import '../../styles/novaCategoria.css'
import { SelectField } from "../ui/SelectField";
import { InputField } from "../ui/InputField";
import { Button } from "../ui/Button";
import { banhoApi } from "../../service/banhoApi";
import { materialApi } from "../../service/materialApi";
import { categoriaApi } from "../../service/categoriaApi";
import { joiaApi } from "../../service/joiaApi";
import { useConfirmacao } from "../../hooks/useConfirmacao";
import { ConfirmarAcaoModal } from "./ConfirmarAcaoModal";
import { somenteInteiros } from '../../utils/quantidade';
import { SeletorImagem } from "../ui/SeletorImagem";
import { arquivoApi } from "../../service/arquivoApi";
import './EditarJoiaModal.css';

const inicializarForm = (joia) => ({
    nome: joia?.nome || "",
    quantidade: joia?.quantidade ?? "",
    quantidadeMinima: joia?.quantidadeMinima ?? "",
    categoriaId: joia?.categoria?.id ?? "",
    banhoId: joia?.banho?.id ?? joia?.banho?.idBanho ?? "",
    materialId: joia?.material?.id ?? joia?.material?.idMaterial ?? "",
    precoFinal: joia?.preco ?? "",
    ativo: joia?.ativo ?? joia?.isAtivo ?? true
});

export function EditarJoiaModal({ isOpen, onClose, joia, onAtualizar }) {
    useFecharComEsc(isOpen, onClose);
    const [banhos, setBanhos] = useState([]);
    const [materiais, setMateriais] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [formValues, setFormValues] = useState(() => inicializarForm(joia));
    const [novaFoto, setNovaFoto] = useState(null);
    const [ultimaAbertura, setUltimaAbertura] = useState(isOpen);

    if (isOpen !== ultimaAbertura) {
        setUltimaAbertura(isOpen);
        if (isOpen) {
            setFormValues(inicializarForm(joia));
            setNovaFoto(null);
        }
    }

    useEffect(() => {
        if (!isOpen) return;

        async function carregarOpcoes() {
            try {
                const [listaBanhos, listaMateriais, listaCategorias] = await Promise.all([
                    banhoApi.listarBanhos(),
                    materialApi.listarMateriais(),
                    categoriaApi.listarCategorias()
                ]);

                setBanhos(listaBanhos);
                setMateriais(listaMateriais);
                setCategorias(listaCategorias);
            } catch (error) {
                console.error("Erro ao carregar opções de edição:", error);
            }
        }

        carregarOpcoes();
    }, [isOpen]);

    const handleChange = (field, value) => {
        setFormValues(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const confirmacao = useConfirmacao();

    const salvar = async (payload) => {
        try {
            await joiaApi.atualizarJoia(joia.id, payload);
            if (novaFoto) {
                await arquivoApi.atualizarFotoJoia(joia.id, novaFoto);
            }
            onAtualizar();
            onClose();
        } catch (error) {
            console.error("Erro ao atualizar a joia:", error);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            nome: formValues.nome,
            quantidadeMinima: Number(formValues.quantidadeMinima) || null,
            categoriaId: Number(formValues.categoriaId) || null,
            banhoId: Number(formValues.banhoId) || null,
            materialId: Number(formValues.materialId) || null,
            precoFinal: Number(formValues.precoFinal) || null,
            isAtivo: formValues.ativo,
            ativo: formValues.ativo
        };

        confirmacao.solicitar({
            titulo: "Salvar alterações",
            mensagem: `Deseja salvar as alterações da joia "${formValues.nome}"?${novaFoto ? " A foto atual será substituída." : ""}`,
            textoConfirmar: "Salvar",
            executar: () => salvar(payload),
        });
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-container modal-container-editar-joia">
                <button className="modal-close-btn" onClick={onClose}>×</button>

                <div className="modal-header">
                    <h2>Editar joia</h2>
                    <p>Atualize as informações da joia selecionada.</p>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <InputField
                        label={"Nome"}
                        type={"text"}
                        placeholder={"Ex: Anel Coração"}
                        required={true}
                        value={formValues.nome}
                        onChange={(e) => handleChange("nome", e.target.value)}
                    />

                    <SelectField
                        data={categorias}
                        label={"Categoria"}
                        value={formValues.categoriaId}
                        onChange={(e) => handleChange("categoriaId", e.target.value)}
                    />

                    <SelectField
                        data={materiais}
                        label={"Material"}
                        value={formValues.materialId}
                        onChange={(e) => handleChange("materialId", e.target.value)}
                    />

                    <SelectField
                        data={banhos}
                        label={"Banho"}
                        value={formValues.banhoId}
                        onChange={(e) => handleChange("banhoId", e.target.value)}
                    />

                    <InputField
                        label={"Quantidade mínima"}
                        type={"number"}
                        placeholder={"Ex: 5"}
                        required={true}
                        value={formValues.quantidadeMinima}
                        onChange={(e) => handleChange("quantidadeMinima", somenteInteiros(e.target.value))}
                    />

                    <InputField
                        label={"Preço final"}
                        type={"number"}
                        step={"0.01"}
                        placeholder={"Ex: 120.00"}
                        required={true}
                        value={formValues.precoFinal}
                        onChange={(e) => handleChange("precoFinal", e.target.value)}
                    />

                    <div className="foto-joia">
                        <span className="foto-joia-rotulo">Foto</span>

                        {joia?.arquivo?.url && !novaFoto && (
                            <div className="foto-joia-atual">
                                <img src={joia.arquivo.url} alt={`Foto atual de ${joia.nome}`} />
                                <span>Foto atual. Escolha outra abaixo para substituir.</span>
                            </div>
                        )}

                        <SeletorImagem
                            label={joia?.arquivo?.url ? "Escolher nova foto" : "Adicionar foto"}
                            value={novaFoto}
                            onChange={setNovaFoto}
                        />
                    </div>

                    <label className="modal-checkbox">
                        <input
                            type="checkbox"
                            checked={formValues.ativo}
                            onChange={(e) => handleChange("ativo", e.target.checked)}
                        />
                        Joia ativa
                    </label>

                    <div className="modal-actions">
                        <Button type="submit">Salvar alterações</Button>
                    </div>
                </form>
            </div>

            <ConfirmarAcaoModal
                pendente={confirmacao.pendente}
                carregando={confirmacao.carregando}
                onConfirmar={confirmacao.confirmar}
                onCancelar={confirmacao.cancelar}
            />
        </div>
    );
}