Name:           rahul-vpn
Version:        0.1
Release:        1%{?dist}
Summary:        Rahul VPN desktop interface
License:        BSD-3-Clause
URL:            https://github.com/rahuljangirworks/netbird
ExclusiveArch:  x86_64
Requires:       netbird%{?_isa} = 0.83.1-1
Obsoletes:      netbird-ui <= 0.83.1-1.rahulvpn.4%{?dist}
Conflicts:      netbird-ui
Requires:       gtk4 >= 4.14
Requires:       webkitgtk6.0
Requires:       xdg-utils
Requires:       polkit

%description
Rahul VPN desktop interface for the stock NetBird daemon and self-hosted mesh.

%install
install -D -m0755 %{vpn_binary} %{buildroot}%{_bindir}/netbird-ui
install -D -m0644 %{vpn_source}/client/ui/build/linux/netbird.desktop %{buildroot}%{_datadir}/applications/org.wails.netbird.desktop
install -D -m0644 %{vpn_source}/client/ui/build/appicon.png %{buildroot}%{_datadir}/pixmaps/netbird.png
install -D -m0644 %{vpn_source}/client/ui/build/linux/polkit/io.netbird.settings.policy %{buildroot}%{_datadir}/polkit-1/actions/io.netbird.settings.policy
install -D -m0644 %{vpn_source}/LICENSE %{buildroot}%{_licensedir}/%{name}/LICENSE

%files
%{_bindir}/netbird-ui
%{_datadir}/applications/org.wails.netbird.desktop
%{_datadir}/pixmaps/netbird.png
%{_datadir}/polkit-1/actions/io.netbird.settings.policy
%license %{_licensedir}/%{name}/LICENSE

%changelog
* Thu Nov 19 2026 Rahul VPN Lab - 0.1-1
- Give Rahul VPN an independent version and manage pilot connection settings in the desktop.

* Thu Nov 19 2026 Rahul VPN Lab - 0.83.1-1.rahulvpn.4
- Open the desktop window from the launcher and clarify About page branding and updates.

* Thu Nov 19 2026 Rahul VPN Lab - 0.83.1-1.rahulvpn.3
- Brand the Linux app, onboarding, icons, and tray while retaining the stock daemon.
