plugins {
    id 'io.papermc.paperweight.userdev'
}

dependencies {
    paperDevBundle('1.20.4-R0.1-SNAPSHOT')
}

tasks {
    shadowJar {
        archiveBaseName.set('minetox-plugin-all')
        archiveClassifier.set('')
        relocate 'org.intellij', 'minetox.libs.org.intellij'
        minimize {
            exclude(dependency('org.slf4j:slf4j-api'))
        }
    }
    reobfJar {
        dependsOn(shadowJar)
    }
    build {
        dependsOn(reobfJar)
    }
    assemble {}
}
