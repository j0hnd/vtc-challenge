<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class AppController extends AbstractController
{
    #[Route('/', name: 'app_home')]
    #[Route('/register', name: 'app_register')]
    #[Route('/login', name: 'app_login')]
    #[Route('/notes', name: 'app_notes')]
    public function index(): Response
    {
        return $this->render('app/index.html.twig');
    }
}