pipeline {
agent any
stages {
stage('Checkout Code') {
steps {
echo 'Fetching code from GitHub'
checkout scm
}
}
stage('Install Dependencies') {
steps {
bat 'npm ci'
}
}
stage('Install Playwright Browsers') {
steps {
bat 'npx playwright install chromium'
}
}
stage('Execute Playwright Tests') {
steps {
bat 'npx playwright test'
}
}
}
post {
always {
archiveArtifacts artifacts:
'playwright-report/**, test-results/**',
allowEmptyArchive: true
echo 'Playwright execution completed'
}
success {
echo 'All tests passed!'
}
failure {
echo 'Some tests failed. Check the execution logs.'
}
}
}