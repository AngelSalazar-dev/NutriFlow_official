# NutriFlow Android shell

A native Android shell (Capacitor) around the NutriFlow web app on Vercel. The app loads
`https://nutriflow-official.vercel.app`, so every Vercel deploy reaches phones with no new APK.
`www/index.html` is only the offline screen.

## Build the APK (Windows)
Requires Android Studio (its bundled JDK 21+) and the Android SDK.

```powershell
npm install
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
npm run apk
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`. Install it with `adb install -r <apk>`
or copy it to the phone.

To point at another deploy (for example a preview): `$env:NUTRIFLOW_URL="https://..."; npx cap sync android`.

## Play Store release
Run `cd android; .\gradlew.bat bundleRelease`, sign it with your upload key (keep the key out of git), and upload the `.aab`.

## iOS
Requires a Mac with Xcode: `npm i @capacitor/ios && npx cap add ios && npx cap open ios`.
