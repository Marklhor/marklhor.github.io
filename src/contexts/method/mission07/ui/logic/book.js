import { bookFonts } from "../../adapters/book-fonts";
import { bookText as copyText } from "../../domain/messages";
import { awardsFor } from "../../domain/awards";
import { summaryModel } from "../../domain/notebook-summary";
import { orbit, summaryView } from "../../adapters/notebook-view";
import { annexView } from "../../adapters/notebook-annex";
import bookTemplate from "../../adapters/book.html?raw";
import bookStyle from "../../adapters/book.css?raw";

export function createBook(session) {
    function printableBook(game, annex = false, fonts = "") {
        const awards = awardsFor(game, session.analysisOfPlan().efficient);
        const model = summaryModel(game, session.learningReport(game), awards, session.runRule, session.estimate());
        const data = {
            ...summaryView(model),
            orbit,
            date: new Date().toLocaleDateString("fr-FR"),
            edition: annex ? copyText.full : copyText.short,
            contents: annex ? copyText.toc : "",
            appendix: annex ? annexView(game, session, awards) : ""
        };
        const body = bookTemplate.replace(/@@(\w+)@@/g, (_, key) => {
            if (!Object.hasOwn(data, key)) throw new Error("Champ de carnet manquant " + key);
            return data[key];
        });
        return copyText.carnetPersonnelMission07.replace("@@edition@@", data.edition) + fonts + bookStyle + "</style><body>" + body + "</body></html>";
    }

    async function downloadBook(annex) {
        if (!session.state.won) return;
        const fonts = await bookFonts();
        const url = URL.createObjectURL(new Blob([printableBook(session.state, annex, fonts)], {
            type: "text/html;charset=utf-8"
        }));
        const link = document.createElement("a");
        link.href = url;
        link.download = copyText.marklhorMission07V418 + (annex ? copyText.complet : copyText.synthese) + ".html";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    return { printableBook, downloadBook };
}
