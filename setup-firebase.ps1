# PowerShell script to create .env.local with Firebase credentials
$envContent = @"
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDah-ko3RKRGRGfOw4TXMLg62-D9r_paHE
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=daq-system-for-industry.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=daq-system-for-industry
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=daq-system-for-industry.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=284613561291
NEXT_PUBLIC_FIREBASE_APP_ID=1:284613561291:web:deff2578a91ba163dec44e
"@

$envContent | Out-File -FilePath ".env.local" -Encoding utf8
Write-Host "✓ Created .env.local file with your Firebase credentials"
Write-Host "✓ The server will auto-reload with the new configuration"




