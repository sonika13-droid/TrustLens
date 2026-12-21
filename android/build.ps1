# Build a local test APK using only Android SDK build tools and the installed JDK.
param([string]$Sdk="$env:LOCALAPPDATA\Android\Sdk",[string]$Jdk="C:\Program Files\Android\Android Studio\jbr",[string]$OutputApk="$(Split-Path $PSScriptRoot)\TrustLens-share.apk")
$ErrorActionPreference='Stop'
$env:JAVA_HOME=$Jdk
$bt=Join-Path $Sdk 'build-tools\36.0.0'
$platform=Join-Path $Sdk 'platforms\android-35\android.jar'
$root=Split-Path $PSScriptRoot
$work=Join-Path ([IO.Path]::GetTempPath()) ('trustlens-'+[guid]::NewGuid())
New-Item -ItemType Directory -Path "$work\assets","$work\classes" | Out-Null
function Invoke-AndroidBuildTool($tool) {
    & $tool @args
    if($LASTEXITCODE -ne 0){throw "$tool failed ($LASTEXITCODE)"}
}
Copy-Item -LiteralPath "$root\documents\research\TrustLens-offline.html" -Destination "$work\assets\check.html"
Copy-Item -LiteralPath "$PSScriptRoot\receive.js" -Destination "$work\assets"
Invoke-AndroidBuildTool "$Jdk\bin\javac.exe" -encoding UTF-8 --release 11 -classpath $platform -d "$work\classes" "$PSScriptRoot\ShareActivity.java"
Invoke-AndroidBuildTool "$Jdk\bin\jar.exe" cf "$work\input.jar" -C "$work\classes" .
Invoke-AndroidBuildTool "$bt\d8.bat" --min-api 26 --lib $platform --output $work "$work\input.jar"
Invoke-AndroidBuildTool "$bt\aapt2.exe" compile --dir "$PSScriptRoot\res" -o "$work\res.zip"
Invoke-AndroidBuildTool "$bt\aapt2.exe" link -R "$work\res.zip" --auto-add-overlay -I $platform --manifest "$PSScriptRoot\AndroidManifest.xml" -A "$work\assets" -o "$work\app.apk"
Invoke-AndroidBuildTool "$Jdk\bin\jar.exe" uf "$work\app.apk" -C $work classes.dex
Invoke-AndroidBuildTool "$bt\zipalign.exe" -f 4 "$work\app.apk" "$work\aligned.apk"
# Each local test build gets an isolated, disposable signing identity.
$env:TL_LOCAL_PASS=[guid]::NewGuid().ToString('N')
try {
    Invoke-AndroidBuildTool "$Jdk\bin\keytool.exe" -genkeypair -alias local -keystore "$work\test.p12" '-storepass:env' TL_LOCAL_PASS -dname "CN=TrustLens Local Test" -keyalg RSA -keysize 2048 -validity 365
    Invoke-AndroidBuildTool "$bt\apksigner.bat" sign --ks "$work\test.p12" --ks-pass env:TL_LOCAL_PASS --out "$work\TrustLens-share.apk" "$work\aligned.apk"
} finally { $env:TL_LOCAL_PASS=$null }
Invoke-AndroidBuildTool "$bt\apksigner.bat" verify --verbose "$work\TrustLens-share.apk"
Invoke-AndroidBuildTool "$bt\aapt2.exe" dump permissions "$work\TrustLens-share.apk"
Copy-Item -LiteralPath "$work\TrustLens-share.apk" -Destination $OutputApk
Get-Item $OutputApk | Select-Object Name,Length
