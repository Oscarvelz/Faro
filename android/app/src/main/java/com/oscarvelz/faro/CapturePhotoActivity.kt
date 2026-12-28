package com.oscarvelz.faro

import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.provider.MediaStore
import android.widget.Toast
import androidx.core.content.FileProvider
import java.io.File

/**
 * La puerta «Imágenes» del widget del Asesor entra por esta isla con la
 * data «pick»: el selector del teléfono elige la imagen y la entrega
 * sigue el camino de la foto, sin permiso de cámara.
 *
 * Su mitad de cámara (ACTION_IMAGE_CAPTURE) quedó retirada el
 * 2026-12-27 por orden de Oscar: la puerta «Cámara» del widget abre
 * ahora la cámara PROPIA de Faro (el visor del escáner, en la app),
 * porque Faro ya tiene la suya y la del teléfono sobraba. El código
 * de la foto queda como estaba, sin llamadores desde los widgets.
 */
class CapturePhotoActivity : Activity() {

    private var photoUri: Uri? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (savedInstanceState != null) {
            photoUri = savedInstanceState.getString(KEY_URI)?.let { Uri.parse(it) }
            return // el resultado llega a onActivityResult como siempre
        }
        // La puerta «Imágenes» del widget del Asesor entra por la misma isla
        // con la data «pick»: el selector del teléfono elige la imagen y la
        // entrega sigue el camino de la foto, sin permiso de cámara.
        if (intent?.data?.toString() == "faro-widget://pick") { openPicker(); return }
        if (checkSelfPermission(android.Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) openCamera()
        else requestPermissions(arrayOf(android.Manifest.permission.CAMERA), REQ_PERM)
    }

    private fun openPicker() {
        val intent = Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI)
        if (intent.resolveActivity(packageManager) == null) { finish(); return }
        @Suppress("DEPRECATION") startActivityForResult(intent, REQ_PICK)
    }

    override fun onRequestPermissionsResult(rq: Int, perms: Array<out String>, res: IntArray) {
        super.onRequestPermissionsResult(rq, perms, res)
        if (rq != REQ_PERM) return
        if (checkSelfPermission(android.Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { openCamera(); return }
        Toast.makeText(this, "Faro necesita el permiso de cámara para fotografiar el recibo.", Toast.LENGTH_LONG).show()
        finish()
    }

    private fun openCamera() {
        val dir = File(cacheDir, "camera").apply { mkdirs() }
        val file = File(dir, "recibo-${System.currentTimeMillis()}.jpg")
        val uri = runCatching { FileProvider.getUriForFile(this, "com.oscarvelz.faro.files", file) }.getOrNull()
        if (uri == null) { finish(); return }
        photoUri = uri
        val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE)
            .putExtra(MediaStore.EXTRA_OUTPUT, uri)
            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
        if (intent.resolveActivity(packageManager) == null) { finish(); return }
        @Suppress("DEPRECATION") startActivityForResult(intent, REQ_CAMERA)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putString(KEY_URI, photoUri?.toString())
    }

    @Deprecated("La isla usa el resultado clásico: una sola petición, sin registro.")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_PICK) {
            val picked = data?.data
            if (resultCode != RESULT_OK || picked == null) { finish(); return }
            val sendPick = Intent(this, MainActivity::class.java)
                .setAction(Intent.ACTION_SEND)
                .setType(contentResolver.getType(picked) ?: "image/*")
                .putExtra(Intent.EXTRA_STREAM, picked)
                .putExtra(EXTRA_HINT, "receipt")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            runCatching { startActivity(sendPick) }
            finish()
            return
        }
        val uri = photoUri
        if (requestCode != REQ_CAMERA || resultCode != RESULT_OK || uri == null) { finish(); return }
        // La foto entra por la bandeja de compartir, con su pista: recibo.
        val send = Intent(this, MainActivity::class.java)
            .setAction(Intent.ACTION_SEND)
            .setType("image/jpeg")
            .putExtra(Intent.EXTRA_STREAM, uri)
            .putExtra(EXTRA_HINT, "receipt")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        runCatching { startActivity(send) }
        finish()
    }

    companion object {
        private const val REQ_CAMERA = 408
        private const val REQ_PERM = 409
        private const val REQ_PICK = 410
        private const val KEY_URI = "photoUri"
        const val EXTRA_HINT = "faro.hint"
    }
}
