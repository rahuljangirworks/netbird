import { Preferences } from "@bindings/services";
import { errorDialogFor } from "@/lib/errors";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/buttons/Button";
import FancyToggleSwitch from "@/components/switches/FancyToggleSwitch";
import { HelpText } from "@/components/typography/HelpText";
import { Input } from "@/components/inputs/Input";
import { Label } from "@/components/typography/Label";
import { SectionGroup } from "@/modules/settings/SettingsSection.tsx";
import { useAutostartSetting, useSettings } from "@/contexts/SettingsContext.tsx";
import { ManagementServerSwitch } from "@/components/ManagementServerSwitch.tsx";
import { ManagementMode, useManagementUrl } from "@/hooks/useManagementUrl.ts";
import { LanguagePicker } from "@/components/LanguagePicker.tsx";
import { ThemePicker } from "@/components/ThemePicker.tsx";
import { useRestrictions } from "@/contexts/RestrictionsContext.tsx";
import { useKeepConnectedOnQuit } from "@/hooks/useKeepConnectedOnQuit.ts";

export function SettingsGeneral() {
    const { t } = useTranslation();
    const { config, setField, saveFields } = useSettings();
    const { autostart, setAutostartEnabled } = useAutostartSetting();
    const { mode, setMode, setUrl, displayUrl, showError, canSave, save, checking, unreachable } =
        useManagementUrl();
    const { mdm, features } = useRestrictions();
    const { keepConnected, setKeepConnectedOnQuit } = useKeepConnectedOnQuit();

    const [deviceName, setDeviceName] = useState("");
    const [savedDeviceName, setSavedDeviceName] = useState("");
    const [deviceReady, setDeviceReady] = useState(false);
    const [savingDevice, setSavingDevice] = useState(false);
    const [savingPilot, setSavingPilot] = useState(false);
    const deviceNameId = useId();
    const normalizedDeviceName = deviceName.trim().toLowerCase();
    const deviceNameInvalid = normalizedDeviceName !== "" &&
        !/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(normalizedDeviceName);
    const pilotConfigured = config.disableDns && config.disableClientRoutes &&
        config.disableServerRoutes && config.disableAutoConnect;

    useEffect(() => {
        let active = true;
        Preferences.Get().then((prefs) => {
            if (!active) return;
            setDeviceName(prefs.deviceName ?? "");
            setSavedDeviceName(prefs.deviceName ?? "");
            setDeviceReady(true);
        }).catch((e: unknown) => {
            if (active) void errorDialogFor(t("settings.error.saveTitle"), e);
        });
        return () => { active = false; };
    }, [t]);

    async function saveDeviceName() {
        setSavingDevice(true);
        try {
            await Preferences.SetDeviceName(normalizedDeviceName);
            setSavedDeviceName(normalizedDeviceName);
            setDeviceName(normalizedDeviceName);
        } catch (e) {
            await errorDialogFor(t("settings.error.saveTitle"), e);
        } finally {
            setSavingDevice(false);
        }
    }

    async function applyPilotSettings() {
        setSavingPilot(true);
        try {
            await saveFields({
                disableDns: true,
                disableClientRoutes: true,
                disableServerRoutes: true,
                disableAutoConnect: true,
            });
        } finally {
            setSavingPilot(false);
        }
    }

    const inputRef = useRef<HTMLInputElement>(null);
    const managementUrlId = useId();
    const prevMode = useRef(mode);
    useEffect(() => {
        if (prevMode.current === ManagementMode.RahulVpn && mode === ManagementMode.SelfHosted) {
            inputRef.current?.focus();
        }
        prevMode.current = mode;
    }, [mode]);

    return (
        <>
            <SectionGroup title={t("settings.general.section.general")}>
                <LanguagePicker />
                <ThemePicker />
                <FancyToggleSwitch
                    value={!config.disableNotifications}
                    onChange={(v) => setField("disableNotifications", !v)}
                    label={t("settings.general.notifications.label")}
                    helpText={t("settings.general.notifications.help")}
                />
                {!mdm.disableAutoConnect && !features.disableUpdateSettings && (
                    <FancyToggleSwitch
                        value={!config.disableAutoConnect}
                        onChange={(v) => setField("disableAutoConnect", !v)}
                        label={t("settings.general.connectOnStartup.label")}
                        helpText={t("settings.general.connectOnStartup.help")}
                    />
                )}
                {(autostart === null || autostart.supported) && (
                    <FancyToggleSwitch
                        value={autostart?.enabled ?? false}
                        onChange={setAutostartEnabled}
                        loading={autostart === null}
                        label={t("settings.general.autostart.label")}
                        helpText={t("settings.general.autostart.help")}
                    />
                )}
                <FancyToggleSwitch
                    value={keepConnected ?? false}
                    onChange={(v) => {
                        void setKeepConnectedOnQuit(v);
                    }}
                    loading={keepConnected === null}
                    label={t("settings.general.keepConnectedOnQuit.label")}
                    helpText={t("settings.general.keepConnectedOnQuit.help")}
                />
            </SectionGroup>

            {!mdm.managementURL && !features.disableUpdateSettings && (
                <SectionGroup title={t("settings.general.section.connection")}>
                    <div>
                        <div className={"flex items-start gap-3"}>
                            <div className={"min-w-0 flex-1"}>
                                <Label htmlFor={managementUrlId}>
                                    {t("settings.general.management.label")}
                                </Label>
                                <HelpText>{t("settings.general.management.help")}</HelpText>
                            </div>
                            <ManagementServerSwitch value={mode} onChange={setMode} />
                        </div>
                        {mode === ManagementMode.RahulVpn && (
                            <div className="mt-2 flex items-center justify-between gap-3">
                                <p dir="ltr" className="break-all font-mono text-sm">{displayUrl}</p>
                                {canSave && (
                                    <Button variant="primary" size="md" disabled={checking} onClick={() => save()}>
                                        {t("common.save")}
                                    </Button>
                                )}
                            </div>
                        )}
                        {mode === ManagementMode.SelfHosted && (
                            <div className={"mt-2 flex items-start gap-3"}>
                                <Input
                                    id={managementUrlId}
                                    dir={"ltr"}
                                    ref={inputRef}
                                    value={displayUrl}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder={t("settings.general.management.urlPlaceholder")}
                                    error={
                                        showError
                                            ? t("settings.general.management.urlError")
                                            : undefined
                                    }
                                    warning={
                                        unreachable
                                            ? t("settings.general.management.urlUnreachable")
                                            : undefined
                                    }
                                    spellCheck={false}
                                    autoComplete={"off"}
                                    autoCorrect={"off"}
                                    autoCapitalize={"off"}
                                />
                                <Button
                                    variant={"primary"}
                                    size={"md"}
                                    disabled={!canSave}
                                    loading={checking}
                                    onClick={() => save()}
                                >
                                    {t("common.save")}
                                </Button>
                            </div>
                        )}
                    </div>
                </SectionGroup>
            )}
            {!features.disableUpdateSettings && (
                <SectionGroup title={t("settings.pilot.title")}>
                    <div>
                        <Label htmlFor={deviceNameId}>{t("settings.pilot.deviceName")}</Label>
                        <HelpText>{t("settings.pilot.deviceHelp")}</HelpText>
                        <div className="flex items-start gap-3">
                            <Input
                                id={deviceNameId}
                                dir="ltr"
                                value={deviceName}
                                disabled={!deviceReady || savingDevice}
                                onChange={(e) => setDeviceName(e.target.value)}
                                error={deviceNameInvalid ? t("settings.pilot.invalidName") : undefined}
                                placeholder="t480-rahul-vpn-pilot"
                                spellCheck={false}
                                autoComplete="off"
                            />
                            <Button
                                variant="primary"
                                size="md"
                                disabled={!deviceReady || deviceNameInvalid || normalizedDeviceName === savedDeviceName}
                                loading={savingDevice}
                                onClick={() => void saveDeviceName()}
                            >
                                {t("common.save")}
                            </Button>
                        </div>
                    </div>
                    {!mdm.disableClientRoutes && !mdm.disableServerRoutes && !mdm.disableAutoConnect && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <Label as="div">{t("settings.pilot.networkTitle")}</Label>
                                <HelpText>{t("settings.pilot.networkHelp")}</HelpText>
                            </div>
                            <Button
                                variant="secondary"
                                size="md"
                                disabled={pilotConfigured || savingPilot}
                                onClick={() => void applyPilotSettings()}
                            >
                                {t(pilotConfigured ? "settings.pilot.applied" : "settings.pilot.apply")}
                            </Button>
                        </div>
                    )}
                </SectionGroup>
            )}
        </>
    );
}
