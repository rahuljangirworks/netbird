//go:build !android && !ios && !freebsd && !js

package services

import "context"

const DesktopVersion = "0.1"

// Version reports only the GUI's own version; the daemon version comes from
// the status feed's DaemonVersion field.
type Version struct{}

func NewVersion() *Version {
	return &Version{}
}

// GUI reports the Rahul VPN release independently of the engine compatibility version.
func (v *Version) GUI(_ context.Context) string {
	return DesktopVersion
}
