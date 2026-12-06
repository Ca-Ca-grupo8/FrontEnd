import { useEffect } from "react";

// Fecha um modal ao pressionar Esc. Se houver outro modal aberto por cima
// (ex.: confirmação dentro de um modal de edição), deixa que ele trate o Esc primeiro.
export function useFecharComEsc(aberto, onClose) {
    useEffect(() => {
        if (!aberto) return;

        const aoPressionarTecla = (event) => {
            if (event.key !== "Escape") return;
            if (document.querySelectorAll(".modal-overlay").length > 1) return;
            onClose?.();
        };

        document.addEventListener("keydown", aoPressionarTecla);
        return () => document.removeEventListener("keydown", aoPressionarTecla);
    }, [aberto, onClose]);
}
