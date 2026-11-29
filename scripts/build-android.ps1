$ErrorActionPreference = 'Stop'
$javaHome = [Environment]::GetEnvironmentVariable('JAVA_HOME', 'User')
$androidHome = [Environment]::GetEnvironmentVariable('ANDROID_HOME', 'User')

if (-not $javaHome -or -not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
  throw 'Java 21 is not configured. Install a JDK and set the user JAVA_HOME variable.'
}
if (-not $androidHome -or -not (Test-Path $androidHome)) {
  throw 'The Android SDK is not configured. Set the user ANDROID_HOME variable.'
}

$env:JAVA_HOME = $javaHome
$env:ANDROID_HOME = $androidHome
$projectRoot = Split-Path $PSScriptRoot
$gradle = Join-Path $projectRoot 'android\gradlew.bat'
& $gradle -p (Join-Path $projectRoot 'android') assembleDebug
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
