plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
// versionCode = the GitHub Actions run number (release tag android-N); local builds are 1.
val code = (System.getenv("VERSION_CODE") ?: "1").toInt()
// The signing key never lives in this public repo. CI signs only when the FARO_KS_B64 / FARO_KS_PASS secrets exist
// (decoded to a temp file, path in FARO_KS_FILE); otherwise it builds an unsigned APK that is signed privately.
val ksFile = System.getenv("FARO_KS_FILE")
val ksPass = System.getenv("FARO_KS_PASS")
android {
    namespace = "com.oscarvelz.faro"
    compileSdk = 34
    defaultConfig {
        applicationId = "com.oscarvelz.faro"
        minSdk = 30
        targetSdk = 34
        versionCode = code
        versionName = "1.$code"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }
    if (!ksFile.isNullOrBlank() && !ksPass.isNullOrBlank()) {
        signingConfigs {
            create("rel") {
                storeFile = file(ksFile)
                storePassword = ksPass
                keyAlias = "faro"
                keyPassword = ksPass
                storeType = "pkcs12"
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            if (!ksFile.isNullOrBlank() && !ksPass.isNullOrBlank()) signingConfig = signingConfigs.getByName("rel")
        }
    }
    buildFeatures { buildConfig = true; compose = true }
    // Glance (the Asesor widget, Tiempo 1): Compose compiler matched to Kotlin 1.9.24.
    composeOptions { kotlinCompilerExtensionVersion = "1.5.14" }
    lint { checkReleaseBuilds = false; abortOnError = false }
    // Widget shots (WidgetShotsTest, Robolectric native graphics): only run by .github/workflows/widget-shots.yml.
    testOptions { unitTests { isIncludeAndroidResources = true } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation("androidx.core:core:1.13.1")
    // El widget del Asesor en Glance (Tiempo 1); los widgets de hoy siguen en RemoteViews.
    implementation("androidx.glance:glance:1.1.1")
    implementation("androidx.glance:glance-appwidget:1.1.1")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.robolectric:robolectric:4.13")
    testImplementation("androidx.test:core:1.6.1")
    testImplementation("androidx.glance:glance-appwidget-testing:1.1.1")
    testImplementation("androidx.glance:glance-testing:1.1.1")
    testImplementation("androidx.compose.ui:ui-test-junit4:1.7.2")
    // El paso del emulador (AsesorEmuTest): aloja el widget de verdad y lo fotografía.
    // La ventana anfitrión corre en el proceso de pruebas: su Kotlin va en este apk.
    androidTestImplementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.24")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:core:1.6.1")
}
