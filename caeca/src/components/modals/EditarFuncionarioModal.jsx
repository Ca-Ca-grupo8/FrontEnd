import { useState } from "react";
import { useFecharComEsc } from "../../hooks/useFecharComEsc";
import { funcionarioApi } from "../../service/funcionarioApi";
import { InputField } from "../ui/InputField";
import { SelectField } from "../ui/SelectField";
import { Button } from "../ui/Button";
import { emitirToast } from "../../utils/toastBus";
import { OPCOES_PERFIL } from "../../utils/perfilOpcoes";
import { useConfirmacao } from "../../hooks/useConfirmacao";
import { ConfirmarAcaoModal } from "./ConfirmarAcaoModal";

// Só é montado enquanto o modal está aberto, então o formulário
// reinicia com os dados do funcionário a cada abertura.
function FormEditarFuncionario({ funcionario, propriaConta, onSalvo }) {
    const [formValues, setFormValues] = useState({
        nome: funcionario.nome || "",
        email: funcionario.email || "",
        perfilUsuario: funcionario.tipoPerfil || "",
    });
    const funcionarioEstaAtivo = funcionario.status === "ATIVO";

    const handleChange = (field, value) => {
        setFormValues(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const confirmacao = useConfirmacao();

    const salvar = async () => {
        // Quem edita outro funcionário só altera o perfil.
        const payload = {
            perfilUsuario: formValues.perfilUsuario,
            ...(propriaConta && {
                nome: formValues.nome,
                email: formValues.email,
            }),
        };

        try {
            await funcionarioApi.atualizar(funcionario.id, payload);

            emitirToast({
                message: "Funcionário atualizado com sucesso",
                type: "success",
            });
            onSalvo();
        } catch {
            // erro exibido pelo interceptor global
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        confirmacao.solicitar({
            titulo: "Salvar alterações",
            mensagem: `Deseja salvar as alterações do funcionário "${formValues.nome || funcionario.nome}"?`,
            textoConfirmar: "Salvar",
            executar: salvar,
        });
    };

    const handleAlterarStatus = () => {
        const acao = funcionarioEstaAtivo ? "inativar" : "ativar";

        confirmacao.solicitar({
            titulo: `${acao === "ativar" ? "Ativar" : "Inativar"} funcionário`,
            mensagem: `Deseja ${acao} o funcionário "${funcionario.nome}"?`,
            textoConfirmar: acao === "ativar" ? "Ativar" : "Inativar",
            executar: async () => {
                await funcionarioApi.atualizar(funcionario.id, {
                    status: funcionarioEstaAtivo ? "INATIVO" : "ATIVO",
                });
                emitirToast({
                    message: `Funcionário "${funcionario.nome}" ${acao === "ativar" ? "ativado" : "inativado"}.`,
                    type: "success",
                });
                onSalvo();
            },
        });
    };

    return (
        <>
        <form onSubmit={handleSubmit} className="modal-form">
            {propriaConta && (
                <>
                    <InputField
                        label={"Nome"}
                        type={"text"}
                        placeholder={"Até 10 caracteres"}
                        required={true}
                        value={formValues.nome}
                        onChange={(e) => handleChange("nome", e.target.value)}
                    />

                    <InputField
                        label={"Email"}
                        type={"email"}
                        placeholder={"nome@empresa.com"}
                        required={true}
                        value={formValues.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                    />
                </>
            )}

            <SelectField
                label={"Perfil"}
                data={OPCOES_PERFIL}
                required={true}
                value={formValues.perfilUsuario}
                onChange={(e) => handleChange("perfilUsuario", e.target.value)}
            />

            <div className="modal-actions">
                <Button type="submit" colorido={true}>
                    Salvar alterações
                </Button>
            </div>

            {!propriaConta && (
                <div className="modal-actions">
                    <Button type="button" colorido={false} onClick={handleAlterarStatus}>
                        {funcionarioEstaAtivo ? "Inativar funcionário" : "Ativar funcionário"}
                    </Button>
                </div>
            )}
        </form>

        <ConfirmarAcaoModal
            pendente={confirmacao.pendente}
            carregando={confirmacao.carregando}
            onConfirmar={confirmacao.confirmar}
            onCancelar={confirmacao.cancelar}
        />
        </>
    );
}

export function EditarFuncionarioModal({ isOpen, onClose, funcionario, propriaConta, onAtualizar }) {
    useFecharComEsc(isOpen, onClose);
    if (!isOpen || !funcionario) return null;

    const handleSalvo = () => {
        onAtualizar?.();
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-container" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close-btn" onClick={onClose}>×</button>

                <div className="modal-header">
                    <h2>Editar funcionário</h2>
                    <p>
                        {propriaConta
                            ? "Atualize as informações da sua conta."
                            : "Você pode alterar apenas o perfil e o status deste funcionário."}
                    </p>
                </div>

                <FormEditarFuncionario funcionario={funcionario} propriaConta={propriaConta} onSalvo={handleSalvo} />
            </div>
        </div>
    );
}
