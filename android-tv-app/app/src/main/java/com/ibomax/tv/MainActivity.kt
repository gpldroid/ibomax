package com.ibomax.tv
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.tv.material3.Button
import androidx.tv.material3.Card
import androidx.tv.material3.MaterialTheme
import androidx.tv.material3.Surface
import androidx.tv.material3.Text

class MainActivity : ComponentActivity() {
    private val viewModel: MainViewModel by viewModels()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val state by viewModel.state.collectAsState()
            MaterialTheme { IboMaxScreen(state, viewModel::refresh) }
        }
    }
}

@OptIn(androidx.tv.material3.ExperimentalTvMaterial3Api::class)
@Composable
private fun IboMaxScreen(state: MainUiState, onRefresh: () -> Unit) {
    Surface(
        modifier = Modifier.fillMaxSize(),
        colors = androidx.tv.material3.SurfaceDefaults.colors(containerColor = Color(0xFF090B14))
    ) {
        if (state.loading) {
            Column(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("IBOMax", fontSize = 42.sp, fontWeight = FontWeight.Black, color = Color.White)
                Spacer(Modifier.height(18.dp))
                CircularProgressIndicator()
                Text("جارٍ تجهيز جهازك...", color = Color.LightGray, modifier = Modifier.padding(top = 16.dp))
            }
        } else WelcomeContent(state, onRefresh)
    }
}

@OptIn(androidx.tv.material3.ExperimentalTvMaterial3Api::class)
@Composable
private fun WelcomeContent(state: MainUiState, onRefresh: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxSize().padding(horizontal = 64.dp, vertical = 42.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center
    ) {
        Column(
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text("IBOMax", fontSize = 54.sp, fontWeight = FontWeight.Black, color = Color(0xFFA78BFA))
            Spacer(Modifier.height(12.dp))
            Text(
                if (state.playlists.isEmpty()) "مرحباً بك" else "تم تسجيل جهازك",
                fontSize = 30.sp, fontWeight = FontWeight.Bold, color = Color.White
            )
            Spacer(Modifier.height(14.dp))
            Text(
                if (state.playlists.isEmpty())
                    "جهازك جاهز. أضف قائمة M3U من بوابة IBOMax ثم اضغط تحديث."
                else "تم العثور على " + state.playlists.size + " قائمة تشغيل مرتبطة بهذا الجهاز.",
                fontSize = 19.sp, color = Color(0xFFB8BDCC), textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(30.dp))
            CredentialCard("DEVICE ID", state.deviceId)
            Spacer(Modifier.height(14.dp))
            CredentialCard("DEVICE KEY", state.deviceKey)
            Spacer(Modifier.height(22.dp))
            Text("افتح الموقع من هاتفك أو حاسوبك:", color = Color(0xFFB8BDCC), fontSize = 17.sp)
            Text(
                "https://ibomax-web-portal.pages.dev",
                color = Color(0xFF67E8F9), fontSize = 19.sp, fontWeight = FontWeight.Bold
            )
            Spacer(Modifier.height(24.dp))
            Button(onClick = onRefresh) {
                Text("تحديث القوائم  ↻", fontSize = 19.sp, fontWeight = FontWeight.Bold)
            }
            if (!state.error.isNullOrBlank()) {
                Spacer(Modifier.height(16.dp))
                Text(state.error, color = Color(0xFFFCA5A5), fontSize = 15.sp, textAlign = TextAlign.Center)
            }
        }
        Spacer(Modifier.width(42.dp))
        Card(
            onClick = onRefresh,
            modifier = Modifier.width(250.dp).height(260.dp),
            shape = RoundedCornerShape(28.dp)
        ) {
            Column(
                modifier = Modifier.fillMaxSize().background(Color(0xFF171A2A)).padding(24.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("TV", fontSize = 54.sp, fontWeight = FontWeight.Black, color = Color(0xFFA78BFA))
                Text(
                    if (state.status.isBlank()) "جارٍ التسجيل" else "الحالة: " + state.status,
                    fontSize = 17.sp, color = Color.White, textAlign = TextAlign.Center
                )
                Spacer(Modifier.height(12.dp))
                Text("اضغط OK للتحديث", fontSize = 14.sp, color = Color(0xFF9CA3AF))
            }
        }
    }
}

@Composable
private fun CredentialCard(label: String, value: String) {
    Column(
        modifier = Modifier.fillMaxWidth(0.82f)
            .background(Color(0xFF171A2A), RoundedCornerShape(16.dp))
            .padding(horizontal = 22.dp, vertical = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(label, color = Color(0xFF9CA3AF), fontSize = 13.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(5.dp))
        Text(
            value.ifBlank { "..." }, color = Color.White,
            fontSize = if (label == "DEVICE ID") 25.sp else 32.sp,
            fontWeight = FontWeight.ExtraBold, textAlign = TextAlign.Center
        )
    }
}
