pipeline {
agent any
environment {
PATH = "/usr/local/bin:${env.PATH}"
}
stages {
stage('Checkout Code') {
steps {
echo 'Fetching code from GitHub'
checkout scm
}
}
stage('Install Dependencies') {
steps {
sh 'npm ci'
}
}
stage('Install Playwright Browsers') {
steps {
sh 'npx playwright install chromium'
}
}
stage('Execute Playwright Tests') {
steps {
sh 'npx playwright test tests/employeevalidation.spec.ts'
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