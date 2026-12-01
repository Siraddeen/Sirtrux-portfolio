param([switch]$VerifyBuild, [string]$OutputDirectory)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$out = if ($OutputDirectory) { [IO.Path]::GetFullPath($OutputDirectory) } else { Join-Path $root 'release' }
[IO.Directory]::CreateDirectory($out) | Out-Null
$archivePath = Join-Path $out 'SIRTRUX_Engineering_Platform_V2.4.3.zip'
$files = @('.env.example','.gitattributes','.gitignore','.prettierrc.json','AGENTS.md','CHANGELOG.md','MASTER_V2.3.md','README.md','shared/catalogue.json','index.html','package.json','package-lock.json','netlify.toml','tsconfig.json','vite.config.ts','vitest.config.ts','eslint.config.js','playwright.config.ts','RELEASE_MANIFEST.json')
$dirs = @('docs','public','scripts','src','supabase','tests','shared/contracts','tools','vendor','sirtrux-studio/src','sirtrux-studio/public','sirtrux-studio/vendor')
$sourceExtensions = @('.ts','.tsx','.css','.js','.mjs','.ps1','.py','.md','.json','.sql','.svg','.webp','.pdf','.glb','.tgz')
$zipEntries = @($files)
$zipEntries += @(".env.example","README.md","index.html","package.json","package-lock.json","netlify.toml","tsconfig.json","vite.config.ts","eslint.config.js") | ForEach-Object { "sirtrux-studio/" + $_ }
foreach ($dir in $dirs) {
    $path = Join-Path $root $dir
    foreach ($file in (Get-ChildItem -File -Recurse -LiteralPath $path)) {
        if (($file.Extension -ne '.tgz' -or $file.Name -eq 'sirtrux-contracts-2.1.0.tgz') -and $file.Extension -in $sourceExtensions -and $file.Name -ne 'direction-d-evidence.mjs' -and $file.Name -notlike '.env*' -and $file.FullName -notmatch '[\\/]dist[\\/]') {
            $zipEntries += $file.FullName.Substring($root.Length+1).Replace('\','/')
        }
    }
}
$zipEntries = $zipEntries | Sort-Object -Unique
$stream = [IO.File]::Open($archivePath,[IO.FileMode]::Create)
$zip = [IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
try {
    foreach ($entry in $zipEntries) {
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Join-Path $root $entry),$entry,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
    }
} finally { $zip.Dispose(); $stream.Dispose() }
$archive = [IO.Compression.ZipFile]::OpenRead($archivePath)
try {
    if (Compare-Object @($zipEntries | Sort-Object) @($archive.Entries.FullName | Sort-Object)) { throw 'Unexpected release archive contents.' }
} finally { $archive.Dispose() }

if ($VerifyBuild) {
    $verifyPath = Join-Path $out ('verify-' + [Guid]::NewGuid())
    [IO.Compression.ZipFile]::ExtractToDirectory($archivePath,$verifyPath)
    Push-Location -LiteralPath $verifyPath
    try {
        npm --prefix sirtrux-studio ci --no-fund --prefer-offline
        if ($LASTEXITCODE -ne 0) { throw 'Clean Studio npm ci failed.' }
        npm --prefix sirtrux-studio run build
        if ($LASTEXITCODE -ne 0) { throw 'Clean Studio build failed.' }
        npm ci --no-fund --prefer-offline
        if ($LASTEXITCODE -ne 0) { throw 'Clean npm ci failed.' }
        npm run build
        if ($LASTEXITCODE -ne 0) { throw 'Clean Portfolio build failed.' }
    } finally {
        Pop-Location
        $resolvedVerify = (Resolve-Path -LiteralPath $verifyPath).Path
        $resolvedOut = (Resolve-Path -LiteralPath $out).Path
        if ([IO.Path]::GetDirectoryName($resolvedVerify) -eq $resolvedOut -and [IO.Path]::GetFileName($resolvedVerify) -like "verify-*") {
            Remove-Item -LiteralPath $resolvedVerify -Recurse -Force
        }
    }
}

$sha256 = [Security.Cryptography.SHA256]::Create()
$hashStream = [IO.File]::OpenRead($archivePath)
try {
    $sha = [BitConverter]::ToString($sha256.ComputeHash($hashStream)).Replace("-", "").ToLowerInvariant()
} finally { $hashStream.Dispose(); $sha256.Dispose() }
$checksum = Join-Path $out 'SHA256SUMS-V2.4.3.txt'
"$sha  $([IO.Path]::GetFileName($archivePath))" | Set-Content -LiteralPath $checksum -Encoding ASCII
Write-Output "$archivePath ($((Get-Item -LiteralPath $archivePath).Length) bytes)"
Write-Output "SHA-256 $sha"
