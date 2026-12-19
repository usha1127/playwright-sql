pipeline {
    agent any

    environment {
        PATH = "/Users/ushaparasuraman/.docker/bin:/usr/local/bin:${env.PATH}"
    }

    stages {
        stage('Checkout Code') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                sh 'docker build --no-cache -t playwright-ts-tests .'
            }
        }

        stage('Run Playwright in Docker') {
            steps {
                script {
                    sh 'docker rm -f playwright-test-run || true'

                    def testStatus = sh(
                        returnStatus: true,
                        script: 'docker run --name playwright-test-run playwright-ts-tests'
                    )

                    // Copy reports even when tests fail
                    sh(
                        returnStatus: true,
                        script: 'docker cp playwright-test-run:/app/playwright-report playwright-report'
                    )
                    sh(
                        returnStatus: true,
                        script: 'docker cp playwright-test-run:/app/test-results test-results'
                    )

                    sh 'docker rm -f playwright-test-run'

                    if (testStatus != 0) {
                        error('Playwright tests failed inside Docker')
                    }
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts(
                artifacts: 'playwright-report/**,test-results/**',
                allowEmptyArchive: true
            )
            publishHTML(target: [
                reportName: 'Playwright HTML Report',
                reportDir: 'playwright-report',
                reportFiles: 'index.html',
                keepAll: true,
                alwaysLinkToLastBuild: true,
                allowMissing: true
            ])
        }
    }
}