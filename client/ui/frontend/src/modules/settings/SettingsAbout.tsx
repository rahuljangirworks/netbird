import { RAHUL_VPN_REPOSITORY, RAHUL_VPN_LICENSE, RAHUL_VPN_RELEASES } from "@/lib/rahulVpn";
import { useTranslation } from "react-i18next";
import { Browser } from "@wailsio/runtime";
import netbirdFull from "@/assets/logos/netbird-full.svg";
import netbirdFullLight from "@/assets/logos/netbird-full-light.svg";
import { useGuiVersion } from "@/hooks/useGuiVersion";
import { useAccentTrigger } from "@/modules/settings/SettingsAccent";

export function SettingsAbout() {
    const { t } = useTranslation();
    const guiVersion = useGuiVersion();
    const handleVersionClick = useAccentTrigger();

    return (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-2 py-8">
            <img src={netbirdFullLight} alt="Rahul VPN" className="h-8 w-auto dark:hidden" />
            <img src={netbirdFull} alt="Rahul VPN" className="hidden h-8 w-auto dark:block" />

            <button
                type="button"
                dir="auto"
                onClick={handleVersionClick}
                className="cursor-text bg-transparent text-sm font-semibold text-nb-gray-100 select-text"
            >
                {t("settings.about.rahulVersion", { version: guiVersion })}
            </button>

            <p className="text-center text-sm text-nb-gray-300">{t("settings.about.rahulUpdates")}</p>

            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm text-nb-gray-200">
                <button
                    type="button"
                    className="rounded-xs underline-offset-4 hover:underline focus-visible:ring-2"
                    onClick={() => Browser.OpenURL(RAHUL_VPN_RELEASES)}
                >
                    {t("settings.about.rahulReleases")}
                </button>
                <button
                    type="button"
                    className="rounded-xs underline-offset-4 hover:underline focus-visible:ring-2"
                    onClick={() => Browser.OpenURL(RAHUL_VPN_REPOSITORY)}
                >
                    {t("settings.about.rahulSource")}
                </button>
                <button
                    type="button"
                    className="rounded-xs underline-offset-4 hover:underline focus-visible:ring-2"
                    onClick={() => Browser.OpenURL(RAHUL_VPN_LICENSE)}
                >
                    {t("settings.about.rahulLicense")}
                </button>
            </div>
        </div>
    );
}
